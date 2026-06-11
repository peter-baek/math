# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Research code accompanying the paper "Gemini 2.5 Pro Capable of Winning Gold at IMO 2025" (arXiv:2507.15855, included as `IMO25.pdf`). It is a pipeline that solves IMO problems by repeatedly generating, self-improving, and verifying solutions with the Gemini API. There is no build system, test suite, or linter — just two Python scripts and data files.

## Commands

```bash
pip install requests                  # only dependency

export GOOGLE_API_KEY=your_key        # required; agent.py exits without it

# Run a single agent on a problem (from the code/ directory)
python agent.py ../problems/imo01.txt --log out.log
# Options: --other_prompts/-o "hint1,hint2"  --max_runs/-m N (default 10)

# Run N agents in parallel
python run_parallel.py ../problems/imo01.txt -n 20 -t 300 -d logs
# Options: --num-agents/-n  --timeout/-t  --log-dir/-d  --max-workers/-w  --other_prompts/-o
```

`run_parallel.py` invokes `agent.py` as a subprocess with `cwd` set to the script's own directory, so problem file paths passed to it are resolved relative to `code/`.

## Repository layout

- `code/agent.py` — the entire solver pipeline, including all LLM prompts
- `code/run_parallel.py` — ProcessPoolExecutor wrapper that runs many agents and scans their logs for success
- `problems/imo01.txt` … `imo06.txt` — IMO 2025 problem statements (plain text, TeX math, `*** Problem Statement ***` header)
- `run_logs/` — reference logs from successful runs (`solution_<problem>_agent_<id>.log`)

## Architecture

The core loop lives in `agent.py` and is a generate–verify–correct cycle, all done through raw `requests` calls to the Gemini `generateContent` REST endpoint (`gemini-2.5-pro`, temperature 0.1, thinking budget 32768 — configured at the top of `agent.py`):

1. **`init_explorations`**: generate an initial solution with `step1_prompt` (a strict system prompt demanding rigor and a fixed Summary/Detailed Solution format), then immediately ask the model to self-improve it. If the model doesn't claim the solution is complete, the run fails fast.
2. **`verify_solution`**: a second Gemini call acting as an IMO grader (`verification_system_prompt`) produces a bug report classifying issues as Critical Errors or Justification Gaps; a third trivial call reduces the verdict to yes/no.
3. **`agent` loop** (up to 30 iterations): on a failed verification, rebuild the conversation with the bug report and `correction_prompt` and regenerate. A solution is accepted only after **5 consecutive passing verifications** (`correct_count >= 5`); the run aborts after **10 consecutive failures** (`error_count >= 10`).
4. **`__main__`**: repeats the whole agent up to `--max_runs` times until one succeeds.

Success is signaled by printing the exact string `Found a correct solution in run` — `run_parallel.py` greps stdout and log files for this phrase to detect winners, so do not change that message without updating both files.

Prompt structure matters: the "Detailed Solution" section is extracted from the model output by string-matching the marker `Detailed Solution` (`extract_detailed_solution`), and only that section is sent to the verifier. The prompts in `agent.py` are the substance of the paper; treat any wording change as a behavioral change, not a refactor.

## Conventions

- `agent.py` shadows the built-in `print` with `log_print`, which tees to stdout and the `--log` file. Any new output in that file should go through `print` as usual to be captured.
- Both scripts carry the MIT license header (Lin Yang, Yichen Huang); keep it intact when editing.
