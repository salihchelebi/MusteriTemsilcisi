import os
import sys
import shutil
import tempfile
import subprocess
from pathlib import Path

# =========================
# AYARLAR
# =========================
SOURCE_FOLDER = r"C:\Users\salih\Desktop\chatbot-TURKCE\chatbot"
REPO_URL = "https://github.com/salihchelebi/MusteriTemsilcisi.git"

TOKEN = (
    os.environ.get("github_token")
    or os.environ.get("GITHUB_TOKEN")
    or os.environ.get("GITHUB-TOKEN")
    or os.environ.get("GITHUBTOKEN")
)

COMMIT_MESSAGE = f"Manual upload from {SOURCE_FOLDER}"
GIT_USER_NAME = "salihchelebi-5925"
GIT_USER_EMAIL = "salihchelebi@gmail.com"


def run(cmd, cwd=None, check=True):
    print(f"> {' '.join(cmd)}")
    result = subprocess.run(
        cmd,
        cwd=cwd,
        text=True,
        capture_output=True,
        shell=False
    )
    if result.stdout:
        print(result.stdout.strip())
    if result.stderr:
        print(result.stderr.strip())
    if check and result.returncode != 0:
        raise RuntimeError(
            f"Komut basarisiz oldu: {' '.join(cmd)}\n"
            f"STDOUT:\n{result.stdout}\nSTDERR:\n{result.stderr}"
        )
    return result


def ensure_git_exists():
    try:
        run(["git", "--version"])
    except Exception:
        raise RuntimeError("Git bulunamadi. Git'i kurup tekrar dene.")


def ensure_source_exists(source_folder):
    src = Path(source_folder)
    if not src.exists():
        raise RuntimeError(f"Kaynak klasor bulunamadi: {source_folder}")
    if not src.is_dir():
        raise RuntimeError(f"Kaynak yol klasor degil: {source_folder}")


def ensure_token_exists(token):
    if not token or not token.strip():
        raise RuntimeError(
            "GitHub token bulunamadi.\n"
            "Su env adlarindan birini tanimla:\n"
            "- github_token\n"
            "- GITHUB_TOKEN\n"
            "- GITHUB-TOKEN\n"
            "- GITHUBTOKEN"
        )


def normalize_repo_url(repo_url: str) -> str:
    repo_url = repo_url.strip()
    if repo_url.endswith("/"):
        repo_url = repo_url[:-1]
    if not repo_url.endswith(".git"):
        repo_url += ".git"
    if not repo_url.startswith("https://github.com/"):
        raise RuntimeError("Bu script HTTPS GitHub repo URL bekliyor.")
    return repo_url


def make_authenticated_url(repo_url: str, token: str) -> str:
    return repo_url.replace("https://", f"https://{token}@")


def remove_everything_except_git(repo_dir: Path):
    for item in repo_dir.iterdir():
        if item.name == ".git":
            continue
        if item.is_dir():
            shutil.rmtree(item, ignore_errors=False)
        else:
            item.unlink(missing_ok=True)


def should_skip(item: Path) -> bool:
    skipped_names = {
        ".git",
        ".gitignore",   # istersen bunu koru veya kaldir
        ".venv",
        "venv",
        "__pycache__",
        ".idea",
        ".vscode"
    }
    return item.name in skipped_names


def copy_folder_contents(src_dir: Path, dst_dir: Path):
    for item in src_dir.iterdir():
        if should_skip(item):
            print(f"Atlandi: {item}")
            continue

        target = dst_dir / item.name

        if item.is_dir():
            shutil.copytree(
                item,
                target,
                dirs_exist_ok=True,
                ignore=shutil.ignore_patterns(
                    ".git", "__pycache__", ".venv", "venv", ".idea", ".vscode"
                )
            )
        else:
            shutil.copy2(item, target)


def print_remote_info(repo_dir: Path):
    print("\nRemote bilgisi:")
    run(["git", "remote", "-v"], cwd=str(repo_dir))


def main():
    ensure_git_exists()
    ensure_source_exists(SOURCE_FOLDER)
    ensure_token_exists(TOKEN)

    repo_url = normalize_repo_url(REPO_URL)
    authenticated_url = make_authenticated_url(repo_url, TOKEN)

    source_path = Path(SOURCE_FOLDER).resolve()

    with tempfile.TemporaryDirectory(prefix="musteri_temsilcisi_upload_") as temp_dir:
        temp_repo = Path(temp_dir) / "repo"

        print("\nHedef repo klonlaniyor...")
        run(["git", "clone", authenticated_url, str(temp_repo)])

        if not temp_repo.exists():
            raise RuntimeError("Repo klonlanamadi.")

        print_remote_info(temp_repo)

        print("\nRepodaki eski dosyalar temizleniyor (.git haric)...")
        remove_everything_except_git(temp_repo)

        print(f"\nDosyalar kopyalaniyor: {source_path}")
        copy_folder_contents(source_path, temp_repo)

        print("\nGit ayarlari yapiliyor...")
        run(["git", "config", "user.name", GIT_USER_NAME], cwd=str(temp_repo))
        run(["git", "config", "user.email", GIT_USER_EMAIL], cwd=str(temp_repo))

        # Origin'i tekrar acikca hedef repoya sabitle
        print("\nOrigin hedef repo olarak tekrar sabitleniyor...")
        run(["git", "remote", "set-url", "origin", authenticated_url], cwd=str(temp_repo))

        print_remote_info(temp_repo)

        print("\nDegisiklikler commit ediliyor...")
        run(["git", "add", "-A"], cwd=str(temp_repo))
        run(["git", "commit", "-m", COMMIT_MESSAGE, "--allow-empty"], cwd=str(temp_repo))

        print("\nAktif branch bulunuyor...")
        branch_result = run(
            ["git", "branch", "--show-current"],
            cwd=str(temp_repo)
        )
        current_branch = branch_result.stdout.strip() or "main"
        print(f"Aktif branch: {current_branch}")

        print("\nForce push yapiliyor...")
        run(
            ["git", "push", "origin", f"HEAD:{current_branch}", "--force"],
            cwd=str(temp_repo)
        )

        print("\nBASARILI: Klasor icerigi dogru repoya yuklendi. ✅")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        print(f"\nHATA: {e}")
        sys.exit(1)
