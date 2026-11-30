# syntax=docker/dockerfile:1

# Build stage: installs the game and its dependencies into /app/.venv.
FROM python:3.14-alpine AS builder
COPY --from=ghcr.io/astral-sh/uv:0.13.10@sha256:a3ea1357342c1a4bf9a0c53a3deb1b55379aefa037338d8113d5771efa01774f /uv /bin/

# Compile the bytecode at build time so the game starts faster, copy the files
# out of the cache mount, leave out the dev group, and use the Python of the image.
ENV UV_COMPILE_BYTECODE=1 \
  UV_LINK_MODE=copy \
  UV_NO_DEV=1 \
  UV_PYTHON_DOWNLOADS=0

WORKDIR /app

# Dependencies first: this layer is rebuilt only when uv.lock or pyproject.toml change.
RUN --mount=type=cache,target=/root/.cache/uv \
  --mount=type=bind,source=uv.lock,target=uv.lock \
  --mount=type=bind,source=pyproject.toml,target=pyproject.toml \
  uv sync --locked --no-install-project

# Then the game itself, installed as a regular package, so the runtime stage
# needs only the virtual environment.
COPY . .
RUN --mount=type=cache,target=/root/.cache/uv \
  uv sync --locked --no-editable

# Runtime stage: Python and the virtual environment, without uv or the sources.
FROM python:3.14-alpine

RUN addgroup -S -g 10001 thehouse && adduser -S -u 10001 -G thehouse -h /home/thehouse thehouse

COPY --from=builder /app/.venv /app/.venv
ENV PATH="/app/.venv/bin:$PATH"

USER 10001:10001
WORKDIR /home/thehouse

# The game is interactive: run the image with `docker run -it`.
CMD ["thehouse"]
