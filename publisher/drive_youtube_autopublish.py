#!/usr/bin/env python3
"""Google Drive -> @OmittedHQ YouTube Private Auto-Publisher (for mamad3011/Pooyanfp).

Watches Google Drive folder `OmittedHQ-AutoPublish` (ID: 1iRE_U6ruq6CgVw_RKMIV-KxcOpug8ojY)
via Composio Connect MCP (using COMPOSIO_API_KEY) OR accepts direct workflow_dispatch inputs.
Downloads MP4 + UPLOAD_BUNDLE zip, auto-compresses >2MB thumbnails, prepares meta.json with
all .srt captions, enforces privacy='private' (owner lock), and invokes `node publisher/youtube.mjs upload`
using the owner's personal 10,000-unit YouTube quota (YT_CLIENT_ID / YT_CLIENT_SECRET / YT_REFRESH_TOKEN).
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import subprocess
import sys
import tempfile
import urllib.error
import urllib.request
import zipfile
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

BASE_DIR = Path(__file__).resolve().parent.parent
UPLOADED_LOG_PATH = BASE_DIR / "publisher" / "drive_uploaded.json"
YOUTUBE_MJS = BASE_DIR / "publisher" / "youtube.mjs"

DEFAULT_DRIVE_FOLDER_ID = "1iRE_U6ruq6CgVw_RKMIV-KxcOpug8ojY"
DEFAULT_DRIVE_FOLDER_NAME = "OmittedHQ-AutoPublish"
MAX_THUMB_BYTES = 1_950_000  # YouTube API hard limit is 2,097,152 bytes (2 MB)

LANG_NAMES = {
    "en": "English",
    "fa": "Persian",
    "ar": "Arabic",
    "es": "Spanish",
    "fr": "French",
    "de": "German",
    "pt": "Portuguese",
    "ru": "Russian",
    "tr": "Turkish",
    "he": "Hebrew",
    "hi": "Hindi",
    "zh-Hans": "Chinese (Simplified)",
    "zh-Hant": "Chinese (Traditional)",
    "ja": "Japanese",
    "ko": "Korean",
    "it": "Italian",
    "nl": "Dutch",
    "pl": "Polish",
    "sv": "Swedish",
    "id": "Indonesian",
}


class ComposioMCPClient:
    def __init__(self, consumer_api_key: str, url: str = "https://connect.composio.dev/mcp"):
        self.url = url
        self.consumer_api_key = consumer_api_key
        self.mcp_session_id: Optional[str] = None
        self._req_id = 0

    def _rpc(self, method: str, params: Optional[Dict[str, Any]] = None, is_notification: bool = False) -> Dict[str, Any]:
        payload: Dict[str, Any] = {"jsonrpc": "2.0", "method": method}
        if not is_notification:
            self._req_id += 1
            payload["id"] = self._req_id
        if params is not None:
            payload["params"] = params
        headers = {
            "Content-Type": "application/json",
            "Accept": "application/json, text/event-stream",
            "User-Agent": "pooyanfp-drive-youtube/1.0",
            "x-consumer-api-key": self.consumer_api_key,
        }
        if self.mcp_session_id:
            headers["Mcp-Session-Id"] = self.mcp_session_id
        req = urllib.request.Request(self.url, data=json.dumps(payload).encode("utf-8"), headers=headers, method="POST")
        with urllib.request.urlopen(req, timeout=120) as resp:
            sid = resp.headers.get("Mcp-Session-Id") or resp.headers.get("mcp-session-id")
            if sid:
                self.mcp_session_id = sid
            raw = resp.read().decode("utf-8", errors="replace").strip()
            if not raw or is_notification:
                return {}
            ctype = resp.headers.get("Content-Type", "")
            if "text/event-stream" in ctype or raw.startswith("event:") or raw.startswith("data:"):
                last_json: Dict[str, Any] = {}
                for line in raw.splitlines():
                    if line.startswith("data:"):
                        chunk = line[5:].strip()
                        if chunk and chunk != "[DONE]":
                            try:
                                last_json = json.loads(chunk)
                            except json.JSONDecodeError:
                                pass
                return last_json
            return json.loads(raw)

    def connect(self) -> None:
        self._rpc(
            "initialize",
            {
                "protocolVersion": "2025-03-26",
                "capabilities": {},
                "clientInfo": {"name": "pooyanfp-drive-youtube", "version": "1.0.0"},
            },
        )
        self._rpc("notifications/initialized", {}, is_notification=True)

    def call_tool(self, name: str, arguments: Dict[str, Any]) -> Dict[str, Any]:
        resp = self._rpc("tools/call", {"name": name, "arguments": arguments})
        if "error" in resp:
            raise RuntimeError(f"MCP error calling {name}: {str(resp['error'])[:240]}")
        result = resp.get("result", {})
        parsed: Optional[Dict[str, Any]] = None
        for item in result.get("content", []):
            if item.get("type") == "text":
                try:
                    parsed = json.loads(item["text"])
                except json.JSONDecodeError:
                    parsed = {"text": item["text"]}
                break
        if result.get("isError"):
            if isinstance(parsed, dict) and isinstance((parsed.get("data") or {}).get("results"), list):
                return parsed
            err_summary = (parsed.get("error") if isinstance(parsed, dict) else None) or str(result)[:240]
            raise RuntimeError(f"Tool error in {name}: {str(err_summary)[:240]}")
        return parsed if parsed is not None else result


class DriveHelper:
    def __init__(self, mcp: ComposioMCPClient, folder_id: str = DEFAULT_DRIVE_FOLDER_ID) -> None:
        self.mcp = mcp
        self.folder_id = folder_id
        self.session_id: Optional[str] = None
        self.account_id: Optional[str] = None
        self.connected = False
        self.files: Dict[str, Dict[str, Any]] = {}

    def connect(self) -> bool:
        res = self.mcp.call_tool(
            "COMPOSIO_SEARCH_TOOLS",
            {
                "queries": [{"use_case": "find files in google drive, download file, create text file, edit file in google drive"}],
                "session": {"generate_id": True},
            },
        )
        data = res.get("data", res)
        self.session_id = (data.get("session") or {}).get("id")
        for st in data.get("toolkit_connection_statuses") or []:
            if (st.get("toolkit") or "").lower() == "googledrive" and st.get("has_active_connection"):
                accts = st.get("accounts") or []
                active = next((a for a in accts if str(a.get("status") or "").upper() == "ACTIVE"), None)
                if active:
                    self.account_id = active.get("id")
                self.connected = True
                break
        if not self.connected:
            print("[drive-yt] Google Drive not active in Composio.", flush=True)
            return False
        self.refresh_folder()
        print(f"[drive-yt] Connected to Drive folder {self.folder_id} ({len(self.files)} files).", flush=True)
        return True

    def _exec(self, slug: str, args: Dict[str, Any], step: str) -> Dict[str, Any]:
        tool: Dict[str, Any] = {"tool_slug": slug, "arguments": args}
        if self.account_id:
            tool["account"] = self.account_id
        res = self.mcp.call_tool(
            "COMPOSIO_MULTI_EXECUTE_TOOL",
            {
                "session_id": self.session_id,
                "sync_response_to_workbench": False,
                "current_step": step,
                "current_step_metric": "0/1",
                "thought": f"Pooyanfp Drive YouTube auto-publisher: {step}",
                "tools": [tool],
            },
        )
        return res["data"]["results"][0]["response"]

    def _list_all_pages(self, q: str, step: str, max_pages: int = 15) -> List[Dict[str, Any]]:
        import time as _time
        out: List[Dict[str, Any]] = []
        tok: Optional[str] = None
        for page_i in range(max_pages):
            args: Dict[str, Any] = {
                "q": q,
                "fields": "nextPageToken, files(id, name, mimeType, size, modifiedTime)",
                "pageSize": 100,
            }
            if tok:
                args["pageToken"] = tok
            resp: Dict[str, Any] = {}
            for attempt in range(4):
                resp = self._exec("GOOGLEDRIVE_FIND_FILE", args, f"{step}_P{page_i+1}")
                if resp.get("successful"):
                    break
                err_s = str(resp.get("error") or resp)[:180]
                wait_s = 3 * (attempt + 1)
                print(f"  [drive-yt] {step}_P{page_i+1} retry {attempt+1}/4 after {wait_s}s: {err_s}", flush=True)
                _time.sleep(wait_s)
            if not resp.get("successful"):
                print(f"  [drive-yt] {step}_P{page_i+1} FAILED: {str(resp.get('error') or resp)[:240]}", flush=True)
                break
            data = resp.get("data") or {}
            out.extend(data.get("files") or [])
            tok = data.get("nextPageToken")
            if not tok:
                break
        return out

    def refresh_folder(self) -> None:
        flist = self._list_all_pages(f"'{self.folder_id}' in parents and trashed = false", "LIST_AUTOPUBLISH_FOLDER")
        if not flist:
            f_resp = self._exec(
                "GOOGLEDRIVE_FIND_FILE",
                {
                    "q": f"name = '{DEFAULT_DRIVE_FOLDER_NAME}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false",
                    "fields": "files(id, name)",
                    "pageSize": 5,
                },
                "FIND_AUTOPUBLISH_FOLDER",
            )
            folders = (f_resp.get("data") or {}).get("files") or []
            if not folders:
                return
            self.folder_id = folders[0]["id"]
            flist = self._list_all_pages(f"'{self.folder_id}' in parents and trashed = false", "LIST_AUTOPUBLISH_FOLDER")
        flist.sort(key=lambda f: f.get("modifiedTime", ""))
        self.files = {f["name"]: f for f in flist if f.get("name") and f.get("id")}

    def find_parts_by_prefix(self, prefix: str) -> List[Dict[str, Any]]:
        """Find all chunk files matching prefix (e.g. 'video.mp4.part') across ALL Drive pages."""
        matches = [f for f in self.files.values() if f["name"].startswith(prefix)]
        safe = prefix.replace("'", "\\'")
        if not matches:
            found = self._list_all_pages(f"name contains '{safe}' and trashed = false", "SEARCH_VIDEO_PARTS")
            matches = [f for f in found if f.get("name", "").startswith(prefix)]
        # Deduplicate by name keeping latest modifiedTime, then sort by name (.part000, .part001, ...)
        by_name: Dict[str, Dict[str, Any]] = {}
        for f in sorted(matches, key=lambda x: x.get("modifiedTime", "")):
            by_name[f["name"]] = f
        return [by_name[k] for k in sorted(by_name.keys())]

    def download_and_join_parts(self, parts: List[Dict[str, Any]], dest: Path) -> Path:
        dest.parent.mkdir(parents=True, exist_ok=True)
        total = 0
        with tempfile.TemporaryDirectory() as ptd, dest.open("wb") as out:
            pdir = Path(ptd)
            for idx, part in enumerate(parts, 1):
                ppath = pdir / part["name"]
                self.download_to_path(part["id"], ppath)
                data = ppath.read_bytes()
                out.write(data)
                total += len(data)
                ppath.unlink(missing_ok=True)
                print(f"  [parts] joined {idx}/{len(parts)}: {part['name']} ({total / 1048576:.1f} MB total)", flush=True)
        return dest

    def find_by_name_anywhere(self, filename: str) -> Optional[Dict[str, Any]]:
        if filename in self.files:
            return self.files[filename]
        safe = filename.replace("'", "\\'")
        resp = self._exec(
            "GOOGLEDRIVE_FIND_FILE",
            {
                "q": f"name = '{safe}' and trashed = false",
                "fields": "files(id, name, mimeType, size, modifiedTime)",
                "orderBy": "modifiedTime desc",
                "pageSize": 5,
            },
            "SEARCH_FILE_BY_NAME",
        )
        flist = (resp.get("data") or {}).get("files") or []
        return flist[0] if flist else None

    def download_to_path(self, file_id: str, dest: Path, is_google_doc: bool = False) -> Path:
        import time as _time
        args: Dict[str, Any] = {"fileId": file_id}
        if is_google_doc:
            args["mime_type"] = "text/plain"
        last_err: Optional[Exception] = None
        for attempt in range(1, 6):
            try:
                resp = self._exec("GOOGLEDRIVE_DOWNLOAD_FILE", args, f"DOWNLOAD_{dest.name}")
                if not resp.get("successful"):
                    raise RuntimeError(f"Drive download failed for {file_id}: {str(resp)[:260]}")
                data = resp.get("data") or {}
                dfc = data.get("downloaded_file_content")
                if isinstance(dfc, dict):
                    s3url = dfc.get("s3url") or dfc.get("download_url") or dfc.get("url")
                    if s3url:
                        stream_download(s3url, dest)
                        return dest
                if isinstance(dfc, str):
                    dest.write_text(dfc, encoding="utf-8")
                    return dest
                for k in ("content", "text", "file_content"):
                    if isinstance(data.get(k), str):
                        dest.write_text(data[k], encoding="utf-8")
                        return dest
                raise RuntimeError(f"Unexpected download response for {file_id}: {list(data.keys())}")
            except Exception as exc:
                last_err = exc
                if attempt < 5:
                    wait_s = min(15, 2 * attempt)
                    print(f"  [retry] download {dest.name} attempt {attempt}/5 failed ({str(exc)[:100]}), retrying in {wait_s}s...", flush=True)
                    _time.sleep(wait_s)
        raise last_err if last_err else RuntimeError(f"Drive download failed for {file_id}")

    def read_json(self, filename: str) -> Optional[Dict[str, Any]]:
        meta = self.files.get(filename)
        if not meta:
            return None
        with tempfile.TemporaryDirectory() as td:
            p = Path(td) / filename
            self.download_to_path(meta["id"], p, is_google_doc=(meta.get("mimeType") == "application/vnd.google-apps.document"))
            raw = p.read_text(encoding="utf-8", errors="replace").strip().lstrip("\ufeff")
            if raw.startswith("```"):
                lines = raw.splitlines()
                if lines and lines[0].startswith("```"):
                    lines = lines[1:]
                if lines and lines[-1].strip() == "```":
                    lines = lines[:-1]
                raw = "\n".join(lines).strip()
            return json.loads(raw)

    def write_text(self, filename: str, content: str, mime_type: str = "application/json") -> bool:
        meta = self.files.get(filename)
        if meta and meta.get("mimeType") != "application/vnd.google-apps.document":
            resp = self._exec(
                "GOOGLEDRIVE_EDIT_FILE",
                {"file_id": meta["id"], "content": content, "mime_type": mime_type},
                f"UPDATE_{filename}",
            )
            return bool(resp.get("successful"))
        cr = self._exec(
            "GOOGLEDRIVE_CREATE_FILE",
            {"name": filename, "parents": [self.folder_id], "mimeType": mime_type, "fields": "id, name, mimeType"},
            f"CREATE_{filename}",
        )
        if not cr.get("successful"):
            return False
        nid = (cr.get("data") or {}).get("id")
        if not nid:
            return False
        self.files[filename] = {"id": nid, "name": filename, "mimeType": mime_type}
        ed = self._exec(
            "GOOGLEDRIVE_EDIT_FILE",
            {"file_id": nid, "content": content, "mime_type": mime_type},
            f"WRITE_{filename}",
        )
        return bool(ed.get("successful"))


def stream_download(url: str, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(url, headers={"User-Agent": "pooyanfp-drive-youtube/1.0"})
    with urllib.request.urlopen(req, timeout=600) as resp, dest.open("wb") as out:
        total = 0
        while True:
            chunk = resp.read(1024 * 1024)
            if not chunk:
                break
            out.write(chunk)
            total += len(chunk)
    print(f"  [dl] {dest.name} ({total / 1048576:.1f} MB)", flush=True)


def ensure_thumbnail_under_2mb(thumb_path: Path, out_path: Path) -> Path:
    size = thumb_path.stat().st_size
    if size <= MAX_THUMB_BYTES:
        return thumb_path
    print(f"  [thumb] {thumb_path.name} is {size / 1048576:.2f} MB (>2 MB limit) — auto-compressing...", flush=True)
    from PIL import Image

    with Image.open(thumb_path) as im:
        rgb = im.convert("RGB")
        if rgb.width > 1280 or rgb.height > 720:
            rgb.thumbnail((1280, 720), Image.LANCZOS)
        for q in (92, 88, 84, 78, 72):
            rgb.save(out_path, format="JPEG", quality=q, optimize=True, progressive=True)
            if out_path.stat().st_size <= MAX_THUMB_BYTES:
                print(f"  [thumb] Compressed to {out_path.stat().st_size / 1048576:.2f} MB (q={q})", flush=True)
                return out_path
    return out_path


def prepare_bundle(bundle_zip: Path, work_dir: Path, job: Dict[str, Any]) -> Path:
    extract_dir = work_dir / "bundle"
    extract_dir.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(bundle_zip) as zf:
        zf.extractall(extract_dir)

    meta_candidates = list(extract_dir.rglob("meta.json")) + list(extract_dir.rglob("youtube.json"))
    if not meta_candidates:
        raise RuntimeError("Bundle zip missing meta.json / youtube.json")
    raw_meta = json.loads(meta_candidates[0].read_text(encoding="utf-8"))

    # Select thumbnail (A/B/C choice or first jpg/png in thumbnails/)
    thumb_choice = str(job.get("thumbnail_choice") or "A").strip().upper()
    thumb_file: Optional[Path] = None
    thumbs_abc = raw_meta.get("thumbnails_abc") or {}
    if thumb_choice in thumbs_abc:
        cand = extract_dir / thumbs_abc[thumb_choice]
        if cand.exists():
            thumb_file = cand
    if thumb_file is None:
        for pat in (f"*thumb_{thumb_choice}*", "*thumb*", "*.jpg", "*.png"):
            found = sorted(extract_dir.rglob(pat))
            imgs = [p for p in found if p.suffix.lower() in (".jpg", ".jpeg", ".png")]
            if imgs:
                thumb_file = imgs[0]
                break
    if thumb_file is not None:
        thumb_file = ensure_thumbnail_under_2mb(thumb_file, work_dir / "thumbnail_yt_ready.jpg")

    # Collect all .srt captions (supporting subtitles/subtitles_<lang>.srt or <lang>.srt)
    captions: List[Dict[str, str]] = []
    seen_langs = set()
    for srt in sorted(extract_dir.rglob("*.srt")):
        stem = srt.stem
        m = re.search(r"subtitles[_-]([A-Za-z-]+)$", stem)
        lang = m.group(1) if m else stem
        if lang in seen_langs:
            continue
        seen_langs.add(lang)
        captions.append({"lang": lang, "name": LANG_NAMES.get(lang, lang), "file": str(srt.resolve())})

    # Enforce owner lock: ALWAYS private! Only attach publishAt when explicitly requested via allow_schedule=True
    allow_schedule = bool(job.get("allow_schedule", False))
    prepared: Dict[str, Any] = {
        "title": job.get("title_override") or raw_meta.get("title"),
        "description": raw_meta.get("description", ""),
        "tags": raw_meta.get("tags", []),
        "categoryId": str(raw_meta.get("categoryId") or "27"),
        "defaultLanguage": raw_meta.get("defaultLanguage", "en"),
        "defaultAudioLanguage": raw_meta.get("defaultAudioLanguage", "en"),
        "privacy": "private",
        "madeForKids": bool(raw_meta.get("madeForKids", False)),
    }
    if allow_schedule and raw_meta.get("publishAt"):
        prepared["publishAt"] = raw_meta["publishAt"]
    if thumb_file is not None:
        prepared["thumbnail"] = str(thumb_file.resolve())
    if captions:
        prepared["captions"] = captions
    playlist_id = job.get("playlist_id") or raw_meta.get("playlistId")
    if playlist_id:
        prepared["playlistId"] = playlist_id

    prepared_path = work_dir / "prepared_meta.json"
    prepared_path.write_text(json.dumps(prepared, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(
        f"  [bundle] title='{prepared['title'][:60]}' | thumb={bool(thumb_file)} | "
        f"captions={len(captions)} | privacy=private | publishAt={prepared.get('publishAt')}",
        flush=True,
    )
    return prepared_path


def prepare_inline_meta(raw_meta: Dict[str, Any], work_dir: Path, job: Dict[str, Any], drive: Optional[DriveHelper] = None) -> Path:
    allow_schedule = bool(job.get("allow_schedule", False))
    prepared: Dict[str, Any] = {
        "title": job.get("title_override") or raw_meta.get("title"),
        "description": raw_meta.get("description", ""),
        "tags": raw_meta.get("tags", []),
        "categoryId": str(raw_meta.get("categoryId") or "25"),
        "defaultLanguage": raw_meta.get("defaultLanguage", "en"),
        "defaultAudioLanguage": raw_meta.get("defaultAudioLanguage", "en"),
        "privacy": "private",
        "madeForKids": bool(raw_meta.get("madeForKids", False)),
    }
    publish_at = job.get("publishAt") or raw_meta.get("publishAt")
    if allow_schedule and publish_at:
        prepared["publishAt"] = publish_at

    # Optional separate thumbnail file in Drive
    thumb_id = (job.get("thumbnail_file_id") or "").strip()
    if not thumb_id and job.get("thumbnail_file_name") and drive is not None:
        found = drive.find_by_name_anywhere(job["thumbnail_file_name"])
        if found:
            thumb_id = found["id"]
    if thumb_id and drive is not None:
        raw_t = drive.download_to_path(thumb_id, work_dir / "thumb_raw.jpg")
        ready_t = ensure_thumbnail_under_2mb(raw_t, work_dir / "thumbnail_yt_ready.jpg")
        prepared["thumbnail"] = str(ready_t.resolve())

    playlist_id = job.get("playlist_id") or raw_meta.get("playlistId")
    if playlist_id:
        prepared["playlistId"] = playlist_id

    prepared_path = work_dir / "prepared_meta.json"
    prepared_path.write_text(json.dumps(prepared, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"  [inline-meta] title='{str(prepared['title'])[:60]}' | privacy=private | publishAt={prepared.get('publishAt')}", flush=True)
    return prepared_path


def fetch_github_raw(rel_path: str, ref: str = "main", repo: str = "mamad3011/Pooyanfp") -> bytes:
    """Fetch a raw file from GitHub (works for both private and public repos using GITHUB_TOKEN)."""
    clean_path = rel_path.strip().lstrip("/")
    local_candidate = BASE_DIR / clean_path
    if local_candidate.exists() and local_candidate.is_file():
        return local_candidate.read_bytes()
    url = f"https://api.github.com/repos/{repo}/contents/{clean_path}?ref={ref or 'main'}"
    headers = {
        "Accept": "application/vnd.github.raw",
        "User-Agent": "pooyanfp-drive-youtube/1.0",
    }
    gh_token = (os.environ.get("GITHUB_TOKEN") or "").strip()
    if gh_token:
        headers["Authorization"] = f"Bearer {gh_token}"
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=120) as resp:
        return resp.read()


def prepare_github_bundle(bundle_github_path: str, commit: str, work_dir: Path, job: Dict[str, Any]) -> Path:
    """Prepare prepared_meta.json + Slot 1 thumbnail directly from a GitHub repo bundle path.

    By default skips raw captions during initial upload (`upload_captions_on_init=False`) so
    initial upload only spends ~1,650 quota units (video + thumbnail) and Antigravity can
    run 0.000s ASR forced-alignment once YouTube generates en:asr.
    """
    ref = (commit or "main").strip()
    bpath = bundle_github_path.strip().strip("/")
    meta_bytes = fetch_github_raw(f"{bpath}/meta.json", ref=ref)
    raw_meta = json.loads(meta_bytes.decode("utf-8"))

    thumb_choice = str(job.get("thumbnail_choice") or "A").strip().upper()
    idx_map = {"A": 0, "B": 1, "C": 2}
    thumb_rel: Optional[str] = None
    ab_thumbs = raw_meta.get("ab_thumbnails") or []
    thumbs_abc = raw_meta.get("thumbnails_abc") or {}
    if thumb_choice in thumbs_abc:
        thumb_rel = str(thumbs_abc[thumb_choice])
    elif isinstance(ab_thumbs, list) and ab_thumbs:
        t_idx = idx_map.get(thumb_choice, 0)
        thumb_rel = str(ab_thumbs[t_idx if t_idx < len(ab_thumbs) else 0])

    thumb_file: Optional[Path] = None
    if thumb_rel:
        raw_thumb_path = work_dir / "thumb_raw.jpg"
        try:
            raw_thumb_path.write_bytes(fetch_github_raw(thumb_rel, ref=ref))
            thumb_file = ensure_thumbnail_under_2mb(raw_thumb_path, work_dir / "thumbnail_yt_ready.jpg")
            print(f"  [gh-bundle] Loaded thumbnail: {thumb_rel}", flush=True)
        except Exception as exc:
            print(f"  [gh-bundle] Thumbnail fetch warning ({thumb_rel}): {exc}", file=sys.stderr, flush=True)

    allow_schedule = bool(job.get("allow_schedule", False))
    prepared: Dict[str, Any] = {
        "title": job.get("title_override") or raw_meta.get("title"),
        "description": raw_meta.get("description", ""),
        "tags": raw_meta.get("tags", []),
        "categoryId": str(raw_meta.get("categoryId") or "27"),
        "defaultLanguage": raw_meta.get("defaultLanguage", "en"),
        "defaultAudioLanguage": raw_meta.get("defaultAudioLanguage", "en"),
        "privacy": "private",
        "madeForKids": bool(raw_meta.get("madeForKids", False)),
    }
    if allow_schedule and (raw_meta.get("publishAt") or raw_meta.get("scheduled_publish_utc")):
        prepared["publishAt"] = raw_meta.get("publishAt") or raw_meta.get("scheduled_publish_utc")
    if thumb_file is not None:
        prepared["thumbnail"] = str(thumb_file.resolve())
    playlist_id = job.get("playlist_id") or raw_meta.get("playlistId")
    if playlist_id:
        prepared["playlistId"] = playlist_id

    prepared_path = work_dir / "prepared_meta.json"
    prepared_path.write_text(json.dumps(prepared, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(
        f"  [gh-bundle] Prepared meta from {bpath}@{ref[:8]} | title={prepared['title']!r} | privacy=private | captions=deferred_for_asr",
        flush=True,
    )
    return prepared_path


def run_youtube_cmd(args_list: List[str]) -> str:
    cmd = ["node", str(YOUTUBE_MJS), *args_list]
    print(f"  [yt] Running: {' '.join(cmd)}", flush=True)
    proc = subprocess.run(cmd, cwd=BASE_DIR, capture_output=True, text=True)
    if proc.stdout:
        print(proc.stdout, flush=True)
    if proc.stderr:
        print(proc.stderr, file=sys.stderr, flush=True)
    if proc.returncode != 0:
        detail = (proc.stderr or proc.stdout or "").strip()[-240:]
        raise RuntimeError(f"youtube.mjs {args_list[0]} exited with {proc.returncode}: {detail}")
    return proc.stdout


def run_youtube_json(args_list: List[str]) -> Any:
    """Run a youtube.mjs read command and parse its JSON stdout."""
    out = run_youtube_cmd(args_list).strip()
    if not out:
        return None
    # youtube.mjs prints pure JSON via out(); locate first '{' or '[' in case of leading log lines
    for ch in ("{", "["):
        idx = out.find(ch)
        if idx >= 0:
            try:
                return json.loads(out[idx:])
            except Exception:
                pass
    return json.loads(out)


def _parse_iso_utc(ts: str) -> Optional[dt.datetime]:
    if not ts:
        return None
    try:
        s = ts.strip().replace("Z", "+00:00")
        p = dt.datetime.fromisoformat(s)
        return p if p.tzinfo else p.replace(tzinfo=dt.timezone.utc)
    except Exception:
        return None


def export_youtube_analytics(drive: DriveHelper, force: bool = False, max_age_hours: float = 3.0) -> Optional[Dict[str, Any]]:
    """Export live @OmittedHQ channel stats, video list, 28d analytics & viewer comments into youtube_analytics.json."""
    now_utc = dt.datetime.now(dt.timezone.utc)
    tehran_now = now_utc.astimezone(dt.timezone(dt.timedelta(hours=3, minutes=30)))

    if not force:
        existing = drive.read_json("youtube_analytics.json")
        if isinstance(existing, dict):
            prev = _parse_iso_utc(str(existing.get("updated_utc") or ""))
            if prev and ((now_utc - prev).total_seconds() / 3600.0) < max_age_hours:
                print("[drive-yt] youtube_analytics.json is fresh (<3h) — skipping refresh.", flush=True)
                return existing

    print("[drive-yt] Exporting live @OmittedHQ analytics -> youtube_analytics.json...", flush=True)
    whoami = None
    stats_doc = None
    comments_list: List[Dict[str, Any]] = []
    analytics_28d_totals = None
    analytics_28d_videos = None
    analytics_28d_traffic = None
    errors: List[str] = []

    try:
        whoami = run_youtube_json(["whoami"])
    except Exception as exc:
        errors.append(f"whoami: {str(exc)[:160]}")

    try:
        stats_doc = run_youtube_json(["stats", "45"])
    except Exception as exc:
        errors.append(f"stats: {str(exc)[:160]}")

    try:
        c_raw = run_youtube_json(["comments", "25"])
        if isinstance(c_raw, list):
            comments_list = c_raw
    except Exception as exc:
        errors.append(f"comments: {str(exc)[:160]}")

    try:
        analytics_28d_totals = run_youtube_json(
            ["analytics", "28", "views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,subscribersGained,subscribersLost,likes,comments,shares"]
        )
    except Exception as exc:
        errors.append(f"analytics_28d_totals: {str(exc)[:160]}")

    try:
        analytics_28d_videos = run_youtube_json(
            ["analytics", "28", "views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,subscribersGained", "video", "-", "-views"]
        )
    except Exception as exc:
        errors.append(f"analytics_28d_videos: {str(exc)[:160]}")

    try:
        analytics_28d_traffic = run_youtube_json(
            ["analytics", "28", "views,estimatedMinutesWatched", "insightTrafficSourceType", "-", "-views"]
        )
    except Exception as exc:
        errors.append(f"analytics_28d_traffic: {str(exc)[:160]}")

    videos_list = (stats_doc or {}).get("videos") or []
    payload = {
        "updated_utc": now_utc.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "updated_tehran": tehran_now.strftime("%Y-%m-%d %H:%M IRST"),
        "channel": whoami,
        "lifetime_statistics": (stats_doc or {}).get("channel"),
        "summary": {
            "videos_listed": len(videos_list),
            "unanswered_comments_count": sum(1 for c in comments_list if c.get("needsAnswer")),
            "total_views_listed": sum(int(v.get("views") or 0) for v in videos_list),
        },
        "analytics_28d_totals": analytics_28d_totals,
        "analytics_28d_top_videos": analytics_28d_videos,
        "analytics_28d_traffic_sources": analytics_28d_traffic,
        "videos": videos_list,
        "recent_comments": comments_list,
        "errors": errors,
    }
    drive.write_text("youtube_analytics.json", json.dumps(payload, ensure_ascii=False, indent=2) + "\n")
    print(f"[drive-yt] Saved youtube_analytics.json ({len(videos_list)} videos, {len(comments_list)} comments).", flush=True)
    return payload


def _process_ops_doc(drive: DriveHelper, filename: str, status_filename: str, dry_run: bool = False) -> Tuple[bool, bool]:
    """Process channel_ops.json or studio_actions.json from OmittedHQ-AutoPublish.

    Returns (did_process, force_refresh_analytics).
    """
    doc = drive.read_json(filename)
    if not doc or str(doc.get("status") or "").lower() != "pending":
        return False, False
    items = doc.get("operations") or doc.get("actions") or []
    if not items:
        return False, False

    now_utc = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    results: List[Dict[str, Any]] = []
    any_error = False
    force_refresh = False

    with tempfile.TemporaryDirectory() as td:
        work = Path(td)
        for idx, act in enumerate(items):
            atype = str(act.get("op") or act.get("action") or "").strip().lower()
            vid = str(act.get("video_id") or act.get("videoId") or "").strip()
            try:
                if atype == "update_video":
                    meta_obj: Dict[str, Any] = {}
                    for k in ("title", "description", "tags", "categoryId", "defaultLanguage", "defaultAudioLanguage", "privacy", "publishAt", "madeForKids", "playlistId"):
                        if act.get(k) is not None:
                            meta_obj[k] = act[k]
                    if act.get("privacyStatus") is not None and "privacy" not in meta_obj:
                        meta_obj["privacy"] = act["privacyStatus"]
                    if act.get("playlist_id") and "playlistId" not in meta_obj:
                        meta_obj["playlistId"] = act["playlist_id"]
                    thumb_id = (act.get("thumbnail_file_id") or act.get("file_id") or "").strip()
                    thumb_name = (act.get("thumbnail_file_name") or act.get("file_name") or "").strip()
                    if not thumb_id and thumb_name:
                        found = drive.find_by_name_anywhere(thumb_name)
                        if found:
                            thumb_id = found["id"]
                    if thumb_id:
                        raw_t = drive.download_to_path(thumb_id, work / f"act_{idx}_thumb.jpg")
                        ready_t = ensure_thumbnail_under_2mb(raw_t, work / f"act_{idx}_thumb_ready.jpg")
                        meta_obj["thumbnail"] = str(ready_t.resolve())
                    mpath = work / f"act_{idx}_meta.json"
                    mpath.write_text(json.dumps(meta_obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
                    if not dry_run:
                        run_youtube_cmd(["update", vid, "--meta", str(mpath)])
                    results.append({"index": idx, "op": atype, "video_id": vid, "ok": True})
                elif atype == "set_thumbnail":
                    thumb_id = (act.get("file_id") or act.get("thumbnail_file_id") or act.get("drive_file_id") or "").strip()
                    thumb_name = (act.get("file_name") or act.get("thumbnail_file_name") or act.get("filename") or "").strip()
                    if not thumb_id and thumb_name:
                        found = drive.find_by_name_anywhere(thumb_name)
                        if found:
                            thumb_id = found["id"]
                    if not thumb_id:
                        raise RuntimeError(f"Thumbnail file not found in Drive (file_id/file_name={thumb_name or 'empty'})")
                    raw_t = drive.download_to_path(thumb_id, work / f"thumb_{idx}_raw.jpg")
                    ready_t = ensure_thumbnail_under_2mb(raw_t, work / f"thumb_{idx}_ready.jpg")
                    if not dry_run:
                        run_youtube_cmd(["thumb", vid, str(ready_t.resolve())])
                    results.append({"index": idx, "op": atype, "video_id": vid, "ok": True})
                elif atype in ("add_comment", "post_comment"):
                    cpath = work / f"act_{idx}_comment.txt"
                    comment_text = str(act.get("text") or act.get("comment") or act.get("comment_text") or "").strip()
                    if not comment_text:
                        raise RuntimeError("Empty comment text")
                    cpath.write_text(comment_text, encoding="utf-8")
                    if not dry_run:
                        run_youtube_cmd(["comment", vid, str(cpath)])
                    results.append({"index": idx, "op": atype, "video_id": vid, "ok": True})
                elif atype == "add_to_playlist":
                    pl_id = str(act.get("playlist_id") or act.get("playlistId") or "").strip()
                    if not dry_run:
                        run_youtube_cmd(["playlist", vid, pl_id])
                    results.append({"index": idx, "op": atype, "video_id": vid, "playlist_id": pl_id, "ok": True})
                elif atype == "reply_comment":
                    thread_id = str(act.get("thread_id") or act.get("parent_id") or act.get("comment_id") or "").strip()
                    reply_text = str(act.get("text") or act.get("message") or act.get("reply") or "").strip()
                    if not thread_id or not reply_text:
                        raise RuntimeError("reply_comment requires 'thread_id' and 'text'")
                    rpath = work / f"act_{idx}_reply.txt"
                    rpath.write_text(reply_text, encoding="utf-8")
                    if not dry_run:
                        run_youtube_cmd(["reply", thread_id, str(rpath)])
                    results.append({"index": idx, "op": atype, "thread_id": thread_id, "ok": True})
                    force_refresh = True
                elif atype == "set_privacy":
                    priv = str(act.get("privacy") or act.get("privacyStatus") or "private").strip().lower()
                    pub_at = str(act.get("publishAt") or "").strip()
                    cmd_args = ["privacy", vid, priv]
                    if pub_at:
                        cmd_args.extend(["--at", pub_at])
                    if not dry_run:
                        run_youtube_cmd(cmd_args)
                    results.append({"index": idx, "op": atype, "video_id": vid, "privacy": priv, "publishAt": pub_at or None, "ok": True})
                    force_refresh = True
                elif atype == "update_channel":
                    ch_obj = {
                        k: act[k]
                        for k in ("description", "keywords", "unsubscribedTrailer", "country", "defaultLanguage")
                        if act.get(k) is not None
                    }
                    if not ch_obj:
                        raise RuntimeError("update_channel needs at least one of description, keywords, unsubscribedTrailer, country, defaultLanguage")
                    ch_path = work / f"act_{idx}_channel.json"
                    ch_path.write_text(json.dumps(ch_obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
                    if not dry_run:
                        run_youtube_cmd(["channelset", str(ch_path)])
                    results.append({"index": idx, "op": atype, "fields": list(ch_obj.keys()), "ok": True})
                    force_refresh = True
                elif atype == "refresh_analytics":
                    force_refresh = True
                    results.append({"index": idx, "op": atype, "ok": True})
                else:
                    results.append({"index": idx, "op": atype, "video_id": vid, "ok": False, "error": f"Unknown op: {atype}"})
                    any_error = True
            except Exception as exc:
                any_error = True
                err_s = f"{type(exc).__name__}: {str(exc)[:260]}"
                print(f"[drive-yt] {filename} #{idx} FAILED: {err_s}", file=sys.stderr, flush=True)
                results.append({"index": idx, "op": atype, "video_id": vid, "ok": False, "error": err_s})

    doc["status"] = "partial_error" if any_error else "done"
    doc["processed_utc"] = now_utc
    doc["results"] = results
    drive.write_text(filename, json.dumps(doc, ensure_ascii=False, indent=2) + "\n")
    drive.write_text(
        status_filename,
        json.dumps({"updated_utc": now_utc, "source": filename, "status": doc["status"], "results": results}, ensure_ascii=False, indent=2) + "\n",
    )
    print(f"[drive-yt] Processed {len(results)} ops from {filename} (status={doc['status']}).", flush=True)
    return True, force_refresh


def process_studio_actions(drive: DriveHelper, dry_run: bool = False) -> Tuple[bool, bool]:
    """Process both channel_ops.json (Neon standard) and studio_actions.json from OmittedHQ-AutoPublish."""
    did_ops, ref_ops = _process_ops_doc(drive, "channel_ops.json", "channel_ops_status.json", dry_run=dry_run)
    did_act, ref_act = _process_ops_doc(drive, "studio_actions.json", "studio_actions_status.json", dry_run=dry_run)
    return (did_ops or did_act), (ref_ops or ref_act)


def run_youtube_upload(video_path: Path, meta_path: Path) -> Dict[str, Any]:
    cmd = ["node", str(YOUTUBE_MJS), "upload", str(video_path), "--meta", str(meta_path)]
    print(f"  [yt] Running: {' '.join(cmd)}", flush=True)
    proc = subprocess.run(cmd, cwd=BASE_DIR, capture_output=True, text=True)
    if proc.stdout:
        print(proc.stdout, flush=True)
    if proc.stderr:
        print(proc.stderr, file=sys.stderr, flush=True)
    if proc.returncode != 0:
        detail = (proc.stderr or proc.stdout or "").strip()[-240:]
        raise RuntimeError(f"youtube.mjs upload exited with {proc.returncode}: {detail}")

    # Parse final JSON object printed by youtube.mjs ({id, url, privacy})
    m = re.search(r"\{\s*\"id\"\s*:\s*\"([^\"]+)\".*?\"url\"\s*:\s*\"([^\"]+)\".*?\}", proc.stdout, re.S)
    if m:
        return {"video_id": m.group(1), "url": m.group(2), "privacy": "private"}
    m2 = re.search(r"https://youtu\.be/([A-Za-z0-9_-]+)", proc.stdout)
    if m2:
        return {"video_id": m2.group(1), "url": f"https://youtu.be/{m2.group(1)}", "privacy": "private"}
    return {"video_id": "", "url": "", "privacy": "private"}


def load_uploaded_log() -> Dict[str, Any]:
    if UPLOADED_LOG_PATH.exists():
        try:
            return json.loads(UPLOADED_LOG_PATH.read_text(encoding="utf-8"))
        except Exception:
            pass
    return {"uploaded": []}


def save_uploaded_log(log: Dict[str, Any]) -> None:
    UPLOADED_LOG_PATH.parent.mkdir(parents=True, exist_ok=True)
    UPLOADED_LOG_PATH.write_text(json.dumps(log, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def git_commit_log(message: str) -> None:
    subprocess.run(["git", "add", str(UPLOADED_LOG_PATH)], cwd=BASE_DIR, check=True)
    staged = subprocess.run(["git", "diff", "--cached", "--quiet"], cwd=BASE_DIR)
    if staged.returncode == 0:
        return
    subprocess.run(["git", "commit", "-m", message], cwd=BASE_DIR, check=True)
    subprocess.run(["git", "push", "origin", "HEAD"], cwd=BASE_DIR, check=True)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--video-drive-id", default="")
    parser.add_argument("--bundle-drive-id", default="")
    parser.add_argument("--video-url", default="")
    parser.add_argument("--bundle-url", default="")
    parser.add_argument("--thumbnail-choice", default="A")
    parser.add_argument("--playlist-id", default="")
    parser.add_argument("--allow-schedule", action="store_true")
    parser.add_argument("--force-analytics", action="store_true")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    composio_key = (os.environ.get("COMPOSIO_API_KEY") or "").strip()
    uploaded_log = load_uploaded_log()
    done_keys = {u.get("dedupe_key") for u in uploaded_log.get("uploaded", []) if u.get("dedupe_key")}

    # Case 1: Direct URL workflow_dispatch (works even without COMPOSIO_API_KEY)
    if args.video_url and args.bundle_url:
        job = {
            "job_id": f"dispatch-{dt.datetime.now(dt.timezone.utc).strftime('%Y%m%d_%H%M%S')}",
            "thumbnail_choice": args.thumbnail_choice,
            "playlist_id": args.playlist_id,
            "allow_schedule": args.allow_schedule,
        }
        with tempfile.TemporaryDirectory() as td:
            work = Path(td)
            vpath = work / "video.mp4"
            bpath = work / "bundle.zip"
            stream_download(args.video_url, vpath)
            stream_download(args.bundle_url, bpath)
            mpath = prepare_bundle(bpath, work, job)
            if args.dry_run:
                print("DRY RUN OK", flush=True)
                return
            res = run_youtube_upload(vpath, mpath)
            print("UPLOAD COMPLETE:", json.dumps(res), flush=True)
        return

    # Case 2: Google Drive mode via Composio
    if not composio_key:
        print(
            "[drive-yt] COMPOSIO_API_KEY secret is not configured in mamad3011/Pooyanfp yet — "
            "add COMPOSIO_API_KEY in repo Settings -> Secrets -> Actions to enable automatic Google Drive uploads.",
            flush=True,
        )
        return

    mcp = ComposioMCPClient(composio_key)
    mcp.connect()
    drive = DriveHelper(mcp, folder_id=os.environ.get("OMITTED_DRIVE_FOLDER_ID") or DEFAULT_DRIVE_FOLDER_ID)
    if not drive.connect():
        return

    # 1. Process channel_ops.json & studio_actions.json (update videos, reply/post comments, playlists, channel branding)
    did_ops, ops_force_analytics = process_studio_actions(drive, dry_run=args.dry_run)

    # 1b. Export live @OmittedHQ analytics snapshot -> youtube_analytics.json (auto every 3h or on demand)
    if not args.dry_run:
        try:
            export_youtube_analytics(drive, force=(bool(args.force_analytics) or ops_force_analytics or did_ops), max_age_hours=1.0)
        except Exception as exc:
            print(f"[drive-yt] youtube_analytics export warning: {exc}", file=sys.stderr, flush=True)

    # 2. Collect pending upload job(s) (supports single job OR {"jobs": [...]} queue, with zip bundle OR inline meta!)
    jobs_to_run: List[Dict[str, Any]] = []
    file_job_root: Optional[Dict[str, Any]] = None
    is_batch_doc = False

    if args.video_drive_id and args.bundle_drive_id:
        jobs_to_run.append({
            "status": "pending",
            "job_id": f"manual-{args.video_drive_id[:10]}",
            "video_file_id": args.video_drive_id,
            "bundle_file_id": args.bundle_drive_id,
            "thumbnail_choice": args.thumbnail_choice,
            "playlist_id": args.playlist_id,
            "allow_schedule": args.allow_schedule,
        })
    else:
        file_job_root = drive.read_json("upload_job.json")
        if file_job_root and isinstance(file_job_root.get("jobs"), list):
            is_batch_doc = True
            jobs_to_run = [j for j in file_job_root["jobs"] if isinstance(j, dict) and str(j.get("status") or "").lower() == "pending"]
        elif file_job_root and str(file_job_root.get("status") or "").lower() == "pending":
            jobs_to_run = [file_job_root]
        else:
            # Auto-detect new .mp4 + .zip pair dropped straight into OmittedHQ-AutoPublish/
            mp4s = [f for f in drive.files.values() if f["name"].lower().endswith(".mp4") and f["id"] not in done_keys]
            zips = [f for f in drive.files.values() if f["name"].lower().endswith(".zip")]
            if mp4s and zips:
                mp4s.sort(key=lambda f: f.get("modifiedTime", ""), reverse=True)
                zips.sort(key=lambda f: f.get("modifiedTime", ""), reverse=True)
                jobs_to_run = [{
                    "status": "pending",
                    "job_id": f"auto-{mp4s[0]['id'][:12]}",
                    "video_file_id": mp4s[0]["id"],
                    "video_file_name": mp4s[0]["name"],
                    "bundle_file_id": zips[0]["id"],
                    "bundle_file_name": zips[0]["name"],
                    "thumbnail_choice": "A",
                    "allow_schedule": False,
                }]

    if not jobs_to_run:
        print("[drive-yt] No pending YouTube upload jobs in OmittedHQ-AutoPublish.", flush=True)
        return

    any_uploaded = False
    last_record: Optional[Dict[str, Any]] = None

    for job in jobs_to_run:
        vid_id = (job.get("video_file_id") or "").strip()
        if not vid_id and job.get("video_file_name"):
            found = drive.find_by_name_anywhere(job["video_file_name"])
            if found:
                vid_id = found["id"]

        video_parts: List[Dict[str, Any]] = []
        parts_prefix = (
            job.get("video_parts_prefix")
            or job.get("parts_prefix")
            or job.get("part_prefix")
            or ""
        ).strip()
        expected_parts = int(job.get("video_parts_count") or job.get("part_count") or 0)
        if not vid_id:
            if not parts_prefix and (job.get("video_file_name") or job.get("mp4_filename")):
                parts_prefix = f"{job.get('video_file_name') or job.get('mp4_filename')}.part"
            if not parts_prefix and job.get("episode_id"):
                ep_prefix = str(job["episode_id"]).strip()
                ep_candidates = [
                    f["name"]
                    for f in drive.files.values()
                    if f["name"].startswith(ep_prefix) and ".part" in f["name"]
                ]
                if ep_candidates:
                    parts_prefix = sorted(ep_candidates)[0].split(".part")[0] + ".part"
            if parts_prefix:
                found_parts = drive.find_parts_by_prefix(parts_prefix)
                if found_parts and (expected_parts <= 0 or len(found_parts) >= expected_parts):
                    video_parts = found_parts
                elif found_parts:
                    msg = f"Waiting for remaining video chunks ({len(found_parts)}/{expected_parts} uploaded for '{parts_prefix}')."
                    print(f"[drive-yt] {msg}", flush=True)
                    drive.write_text(
                        "upload_status.json",
                        json.dumps(
                            {
                                "updated_utc": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                                "state": "waiting_for_chunks",
                                "message": msg,
                                "job_id": job.get("job_id") or job.get("episode_id"),
                            },
                            ensure_ascii=False,
                            indent=2,
                        ) + "\n",
                    )
                    continue

        inline_meta = job.get("meta") if isinstance(job.get("meta"), dict) else None
        gh_bundle_path = (job.get("bundle_github_path") or "").strip()
        gh_bundle_commit = (job.get("commit") or job.get("bundle_github_commit") or "main").strip()
        bnd_id = (job.get("bundle_file_id") or "").strip()
        if not bnd_id and job.get("bundle_file_name"):
            found = drive.find_by_name_anywhere(job["bundle_file_name"])
            if found:
                bnd_id = found["id"]

        if (not vid_id and not video_parts) or (not bnd_id and not inline_meta and not gh_bundle_path):
            msg = f"Waiting for missing Drive files (video_id={bool(vid_id)}, video_parts={len(video_parts)}, bundle_id={bool(bnd_id)}, gh_bundle={bool(gh_bundle_path)}, inline_meta={bool(inline_meta)})."
            print(f"[drive-yt] {msg}", flush=True)
            drive.write_text(
                "upload_status.json",
                json.dumps(
                    {
                        "updated_utc": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                        "state": "waiting_for_files",
                        "message": msg,
                        "job_id": job.get("job_id") or job.get("episode_id"),
                    },
                    ensure_ascii=False,
                    indent=2,
                ) + "\n",
            )
            continue

        video_key = vid_id if vid_id else f"parts:{parts_prefix}:{len(video_parts)}"
        meta_key = bnd_id if bnd_id else (f"gh:{gh_bundle_path}@{gh_bundle_commit}" if gh_bundle_path else f"inline:{job.get('job_id', 'short')}")
        dedupe_key = f"{video_key}:{meta_key}"
        if dedupe_key in done_keys and not args.video_drive_id:
            print(f"[drive-yt] Already uploaded ({dedupe_key}) — skipping duplicate.", flush=True)
            continue

        now_utc = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        # Pre-flight 1-unit YouTube quota check before downloading 100+ Drive chunks!
        if not args.dry_run:
            try:
                run_youtube_json(["whoami"])
            except Exception as qexc:
                if "quotaExceeded" in str(qexc) or "quota" in str(qexc).lower():
                    print(f"[drive-yt] YouTube daily quota exhausted — keeping job pending until 08:00 UTC reset.", flush=True)
                    drive.write_text(
                        "upload_status.json",
                        json.dumps(
                            {
                                "updated_utc": now_utc,
                                "state": "waiting_for_quota_reset",
                                "job_id": job.get("job_id") or job.get("episode_id"),
                                "message": "YouTube daily 10,000-unit quota exhausted; will auto-retry cleanly after 08:00 UTC (11:30 AM Tehran).",
                            },
                            ensure_ascii=False,
                            indent=2,
                        ) + "\n",
                    )
                    continue

        try:
            with tempfile.TemporaryDirectory() as td:
                work = Path(td)
                if vid_id:
                    vpath = drive.download_to_path(vid_id, work / "video.mp4")
                else:
                    vpath = drive.download_and_join_parts(video_parts, work / "video.mp4")
                    expected_sha = (job.get("sha256") or job.get("video_sha256") or job.get("expected_sha256") or "").strip().lower()
                    if expected_sha:
                        import hashlib
                        h = hashlib.sha256()
                        with vpath.open("rb") as fh:
                            for blk in iter(lambda: fh.read(1024 * 1024), b""):
                                h.update(blk)
                        got_sha = h.hexdigest().lower()
                        if got_sha != expected_sha:
                            raise RuntimeError(f"Joined MP4 SHA-256 mismatch: expected {expected_sha[:16]} got {got_sha[:16]}")
                        print(f"  [parts] SHA-256 verified OK ({got_sha[:16]}...)", flush=True)
                if bnd_id:
                    bpath = drive.download_to_path(bnd_id, work / "bundle.zip")
                    mpath = prepare_bundle(bpath, work, job)
                elif gh_bundle_path:
                    mpath = prepare_github_bundle(gh_bundle_path, gh_bundle_commit, work, job)
                else:
                    mpath = prepare_inline_meta(inline_meta, work, job, drive=drive)

                # Omitted 2.0 Hard Production Gate (Federal-Reserve Vault Enforcer)
                if not job.get("owner_override_gate"):
                    import omitted_gate  # local module in publisher/
                    manifest_path = None
                    for cand in ("shotlist.json", "edit_manifest.json", "manifest.json"):
                        hits = list(work.rglob(cand))
                        if hits:
                            manifest_path = hits[0]
                            break
                    gate_report = omitted_gate.run_gate(vpath, mpath, manifest_path=manifest_path)
                    gate_report["job_id"] = job.get("job_id")
                    gate_report["checked_utc"] = now_utc
                    drive.write_text("gate_report.json", json.dumps(gate_report, ensure_ascii=False, indent=2) + "\n")
                    if not gate_report.get("passed"):
                        reasons = "; ".join(gate_report.get("failures") or ["Failed Omitted 2.0 hard gate"])
                        print(f"[drive-yt] GATE REJECTED {job.get('job_id')}: {reasons}", file=sys.stderr, flush=True)
                        job["status"] = "gate_rejected"
                        job["gate_failures"] = gate_report.get("failures")
                        drive.write_text(
                            "upload_status.json",
                            json.dumps(
                                {
                                    "updated_utc": now_utc,
                                    "state": "gate_rejected",
                                    "job_id": job.get("job_id"),
                                    "failures": gate_report.get("failures"),
                                    "message": "Blocked by Omitted 2.0 Federal-Reserve Hard Gate (see gate_report.json).",
                                },
                                ensure_ascii=False,
                                indent=2,
                            ) + "\n",
                        )
                        continue
                    print(f"[drive-yt] GATE PASSED for {job.get('job_id')} ({gate_report.get('duration_sec')}s).", flush=True)

                if args.dry_run:
                    print(f"[drive-yt] DRY RUN complete for {job.get('job_id')}.", flush=True)
                    continue
                res = run_youtube_upload(vpath, mpath)

            record = {
                "dedupe_key": dedupe_key,
                "job_id": job.get("job_id"),
                "video_file_id": vid_id or video_key,
                "bundle_file_id": bnd_id or "inline_meta",
                "youtube_video_id": res.get("video_id"),
                "youtube_url": res.get("url"),
                "privacy": "private",
                "uploaded_utc": now_utc,
            }
            uploaded_log.setdefault("uploaded", []).append(record)
            uploaded_log["uploaded"] = uploaded_log["uploaded"][-100:]
            done_keys.add(dedupe_key)
            save_uploaded_log(uploaded_log)
            any_uploaded = True
            last_record = record

            job["status"] = "done"
            job["youtube_video_id"] = res.get("video_id")
            job["youtube_url"] = res.get("url")
            job["uploaded_utc"] = now_utc
            print(f"[drive-yt] SUCCESS -> {res.get('url')} (private)", flush=True)
        except Exception as exc:
            err_msg = f"{type(exc).__name__}: {str(exc)[:300]}"
            print(f"[drive-yt] ERROR on {job.get('job_id') or job.get('episode_id')}: {err_msg}", file=sys.stderr, flush=True)
            if "quotaExceeded" in err_msg or "quota" in err_msg.lower():
                job["status"] = "pending"
                drive.write_text(
                    "upload_status.json",
                    json.dumps(
                        {
                            "updated_utc": now_utc,
                            "state": "waiting_for_quota_reset",
                            "job_id": job.get("job_id") or job.get("episode_id"),
                            "error": err_msg,
                        },
                        ensure_ascii=False,
                        indent=2,
                    ) + "\n",
                )
            else:
                job["status"] = "error"
                job["error"] = err_msg
                drive.write_text(
                    "upload_status.json",
                    json.dumps(
                        {"updated_utc": now_utc, "state": "error", "job_id": job.get("job_id") or job.get("episode_id"), "error": err_msg},
                        ensure_ascii=False,
                        indent=2,
                    ) + "\n",
                )

    if any_uploaded:
        git_commit_log(f"chore: record auto-uploaded @OmittedHQ video(s) ({last_record.get('youtube_video_id') if last_record else 'batch'})")
    if file_job_root is not None:
        drive.write_text("upload_job.json", json.dumps(file_job_root, ensure_ascii=False, indent=2) + "\n")
    if last_record is not None:
        drive.write_text(
            "upload_status.json",
            json.dumps(
                {
                    "updated_utc": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                    "state": "uploaded_private",
                    "last_upload": last_record,
                    "recent_uploads": uploaded_log.get("uploaded", [])[-5:],
                    "total_auto_uploads": len(uploaded_log.get("uploaded", [])),
                },
                ensure_ascii=False,
                indent=2,
            ) + "\n",
        )


if __name__ == "__main__":
    main()
