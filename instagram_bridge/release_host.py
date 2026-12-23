#!/usr/bin/env python3
"""Zero-commit rolling media host via GitHub Releases (tag: ig-live-media).

Uploads temporary JPEG assets to a single rolling GitHub Release using
GITHUB_TOKEN (no git commits, no branch mutations) so Instagram Graph API
can fetch public HTTPS image URLs without polluting git history.
"""
from __future__ import annotations

import json
import os
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, Dict, Optional

DEFAULT_RELEASE_TAG = "ig-live-media"


def _gh_request(
    url: str,
    token: str,
    method: str = "GET",
    data: Optional[bytes] = None,
    content_type: str = "application/json",
    timeout: int = 30,
) -> Dict[str, Any]:
    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "Pooyanfp-ig-bridge/1.0",
    }
    if data is not None:
        headers["Content-Type"] = content_type
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        raw = resp.read()
        if not raw:
            return {}
        return json.loads(raw.decode("utf-8"))


def _ensure_release(repo: str, token: str, tag: str) -> Dict[str, Any]:
    tag_url = f"https://api.github.com/repos/{repo}/releases/tags/{urllib.parse.quote(tag)}"
    try:
        return _gh_request(tag_url, token, method="GET")
    except urllib.error.HTTPError as exc:
        if exc.code != 404:
            raise
    branch = os.environ.get("GITHUB_REF_NAME", "main") or "main"
    payload = json.dumps(
        {
            "tag_name": tag,
            "target_commitish": branch,
            "name": "Instagram Live Media Host",
            "body": "Zero-commit rolling media CDN for Pooyanfp Instagram bridge.",
            "draft": False,
            "prerelease": False,
        }
    ).encode("utf-8")
    create_url = f"https://api.github.com/repos/{repo}/releases"
    return _gh_request(create_url, token, method="POST", data=payload)


def upload_to_release_asset(
    local_path: Path,
    asset_name: Optional[str] = None,
    tag: str = DEFAULT_RELEASE_TAG,
) -> str:
    """Upload or overwrite an image asset on the rolling GitHub release and return its public URL."""
    token = os.environ.get("GITHUB_TOKEN", "").strip()
    repo = os.environ.get("GITHUB_REPOSITORY", "mamad3011/Pooyanfp").strip() or "mamad3011/Pooyanfp"
    if not token:
        raise RuntimeError("GITHUB_TOKEN is required to upload rolling release media asset.")

    final_name = (asset_name or local_path.name).strip()
    release = _ensure_release(repo, token, tag)
    release_id = release["id"]

    # Delete existing asset with identical name (--clobber equivalent)
    for asset in release.get("assets") or []:
        if asset.get("name") == final_name:
            del_url = f"https://api.github.com/repos/{repo}/releases/assets/{asset['id']}"
            try:
                _gh_request(del_url, token, method="DELETE")
            except urllib.error.HTTPError as exc:
                if exc.code != 404:
                    raise

    upload_url = (
        f"https://uploads.github.com/repos/{repo}/releases/{release_id}/assets"
        f"?name={urllib.parse.quote(final_name)}"
    )
    raw = local_path.read_bytes()
    ctype = "image/jpeg" if final_name.lower().endswith((".jpg", ".jpeg")) else "application/octet-stream"
    res = _gh_request(upload_url, token, method="POST", data=raw, content_type=ctype, timeout=60)
    dl_url = res.get("browser_download_url") or f"https://github.com/{repo}/releases/download/{tag}/{urllib.parse.quote(final_name)}"
    return str(dl_url)
