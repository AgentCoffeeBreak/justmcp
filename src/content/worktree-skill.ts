/**
 * Direct answer for the Using Git Worktrees page.
 * Sentences follow skills/using-git-worktrees/SKILL.md in obra/superpowers.
 * The git-worktree manual section is separate and is not the source of this copy.
 */
import type { Locale } from "../site.config.ts";

export const WORKTREE_SKILL_SOURCE =
  "https://github.com/obra/superpowers/blob/main/skills/using-git-worktrees/SKILL.md";

export function worktreeSkillLead(locale: Locale): string {
  if (locale === "zh") {
    return "这份技能用来准备隔离的工作区，并优先使用平台自带的工作树工具。没有原生工具时才退回 git。创建之前，它比较 git rev-parse --git-dir 和 git rev-parse --git-common-dir（子模块按普通仓库处理），并用 ls -d .worktrees 或 ls -d worktrees 查看已有目录。退回命令是 git worktree add \"$path\" -b \"$BRANCH_NAME\"。";
  }
  return "Using Git Worktrees is an Agent Skill for an isolated workspace. It prefers a native worktree tool and falls back to git only when none is available. Before creating one, it compares git rev-parse --git-dir with git rev-parse --git-common-dir (a submodule is not a worktree) and runs ls -d .worktrees or ls -d worktrees. The fallback is git worktree add \"$path\" -b \"$BRANCH_NAME\".";
}

export function worktreeSkillMeta(locale: Locale): string {
  if (locale === "zh") {
    return "这份技能先比较 git dir 与 common dir，用 ls 查看 .worktrees 或 worktrees，没有原生工具时运行 git worktree add -b。它是 Agent Skill，不是 MCP 服务器。";
  }
  return "Using Git Worktrees detects a linked worktree, looks for .worktrees or worktrees, then runs git worktree add with -b when no native tool exists.";
}
