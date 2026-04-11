# External — Career-Ops (Santifer)

This directory contains **[career-ops](https://github.com/santifer/career-ops)** as a **Git submodule**: Santiago Fernández de Valderrama’s Claude Code–oriented job-search automation system (modes, batch scripts, PDF pipeline, Go dashboard, etc.).

- **Article:** [Career-Ops system](https://santifer.io/career-ops-system)  
- **License:** MIT (see `career-ops/LICENSE`)  
- **Note:** It is a **separate stack** from ATS Elite (Next.js). Use it on its own with Claude Code / Node per upstream `README.md` and `docs/SETUP.md`.

## After cloning this repo

```bash
git submodule update --init --recursive
```

## Update the submodule to latest upstream

```bash
cd external/career-ops
git fetch origin
git checkout main   # or the branch you track
git pull
cd ../..
git add external/career-ops
git commit -m "chore: bump career-ops submodule"
```
