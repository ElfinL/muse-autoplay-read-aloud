#!/usr/bin/env python3
"""Generate the extension icon PNGs (16/48/128) into ../icons/.

The repository stores icons as base64 text inside this script so the whole
project stays plain-text and reproducible. Run once after cloning:

    python3 tools/make-icons.py

產生插件圖示 PNG（16/48/128）到 ../icons/。倉庫以 base64 文字保存圖示，
讓整個專案保持純文字、可複製。下載後執行一次即可：

    python3 tools/make-icons.py
"""

import base64
import os

ICONS = {
    "icon16.png": "iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAYklEQVR4nGNgoBAwogu86FnwH58GiZIEFD1wDiGNuAxiIkUTNsCEzXabljKCGmF6cLqAGEPwGgAzhJBBRIUBPkOIDkRcrmEh1oAjNV1YxQkagEsjQQMIaYSBgU+JFGcmigEAhtAkHaqHydwAAAAASUVORK5CYII=",
    "icon48.png": "iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAABKUlEQVR4nO2Zuw3CMBRFL4ghGCbDMARKRZkKMQTDMEy2gOo1Tuw4eV8snzYfnZtrx5YMdDosTnsfmF/vr4YIcb3fdjlV36wtnlIbZPMma/GUrSDn0kVv+RqHbIAI8kTJZTVAJHki51QcQv/AIkDEr0+subXVQOSvT6SOIg0M0yjxmkOIDaFhGl2CiM8B6xAqk9iyDdW/kEUI9d+odhtm64BWCNOFTKMNl5VYMoTbVkKqDfe9EDeEewCA18ZF2OUQn8fz8LPuDXDkAccGuOKEeQApccIsgLQ4YTIHtOQB5QY0xQmVABbihPgQspQHBBuwFidEGvCSB5IAew8XPEgd3bcSXBYBIrew5tZeA0DMFnJO2QYihSi5FIdQhBBbDu0fs6ZEO+judJj8AGDaZdg6b2TlAAAAAElFTkSuQmCC",
    "icon128.png": "iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAADGUlEQVR4nO3dy21UQRSE4WNEEA6GYByExYolK0QQBEMwZAGLUaMxeGb6cU4/Tv3fGjFXXXWrxxYSZgAAAAAAQMXT6ge49uv7j9+rn2GG59eXbc596YOoBP7IykJM/2BCv292GaZ9GMG3mVWE8A8h+DHRRfgQ+ZcT/rjoMwxpF8HHiFgD9wUg/DgRZ+taAMKP533GbgUg/Hk8z9qlAIQ/n9eZDxeA8NfxOPuhAhD+eqMZdBeA8PcxkkXoL4Kwv64C8PbvpzeT5gIQ/r56suEKENdUAN7+/bVmxAKIqy4Ab/85WrJiAcRRAHFVBWD+z1ObGQsgjgKIowDiHhZg5/v/09fPqx9hazXZHb8AlGDM8QUwu5SAIvRJUYCCErRLVQAz1qBVugIUlKBO2gKYsQY1UhegoAS3SRTAjDW4RaYABSV4S64AZqzBNckCFJRAvABmrIF8AQrVElCAK4prQAHeoVQCCnCDyhpQgAeyl4ACVMi8BhSgQcYSUIBG2daAAnTKUgIKMCDDGlAAByeXgAI4OXUNKICz00pAAQKctAYUINAJJaAAwXZfAwowya4l+Lj6ART8/PJt9SPcxAIE2zl8MxYgzO7BFyxAgFPCN2MBXJ0UfMECODkxfDMWYNipwRcswIDTwzdjAbpkCL5gARplCt+MBaiWLfiCBaiQNXwzFuCuzMEXFOAdCsEXXAH/UArfjAX4Sy34ggUw3fDNxBdAOfhCdgEI/0JuAQj+LakFIPz/SSwAwd+WfgEI/760C0DwdVIuAOHXS7UABN8uzQIQfp/jF4DgxzzV/KGd//dQ3Pb8+vIw3zRXAPpQAHEUQFxVAWruEuylNjMWQBwFEFddAK6Bc7RkxQKIayoAK7C/1oxYAHHNBWAF9tWTTdcCUIL99GbCFSCuuwCswD5GshhaAEqw3mgGw1cAJVjH4+xdvgNQgvm8ztztSyAlmMfzrF1/CqAE8bzP2P3HQEoQJ+JsQ8PiH5P6iHypQn8RxBqMiz7DaQGxBm1mvTzT31CKcN/s1Vw60ZThYuVVudUdrVIIvhsBAAAAAIAV/gBU6gaIXluhiQAAAABJRU5ErkJggg==",
}


def main() -> None:
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    out_dir = os.path.join(root, "icons")
    os.makedirs(out_dir, exist_ok=True)
    for name, data in ICONS.items():
        path = os.path.join(out_dir, name)
        with open(path, "wb") as fh:
            fh.write(base64.b64decode(data))
        print(f"wrote {path}")


if __name__ == "__main__":
    main()
