---
title: A working build isn't a working agent
tags:
  - ai
  - agents
  - workflow
notion_page: https://app.notion.com/p/3d76cffaff9c8180bad0ffe775ec6a29
format: dev.to
project: General
devto_article_id: 5235835
devto_api_url: https://dev.to/michaeltruong/a-working-build-isnt-a-working-agent-3e66
last_devto_sync: 2026-12-11T03:41:42.013Z
devto_draft_url: https://dev.to/michaeltruong/a-working-build-isnt-a-working-agent-1n40-temp-slug-2551297?preview=4c6df0b08d12a7d9bbcd4d2c352b712c0d236800ff40790190ea8303d3ffc9fea2be424f62800bfb4ac9b1286a80d0066182369218da78f0b33fab3
---

# A working build isn't a working agent

<!--
Published on dev.to 2026-12-11. Arc: apparent agent failure → readiness alternative → Node mismatch → Builds split → scope mismatch → wiring habit → short closing → Takeaway.
-->

I use Cursor Cloud Agents to develop and maintain [Codenames AI](https://codenames-ai.com/). When a run goes sideways, I still reach for the usual agent explanations first: the model ignored a rule, the prompt was thin, the context was incomplete. The symptoms point the same way: engine errors, hooks that never fire, instructions the model was told to follow that never show up in what it actually ran.

Often the quieter explanation is environment readiness. The work assumed a toolchain, search path, or startup gate that this session never picked up, even when preparation elsewhere on the platform looked fine.

## When the Build had Node, the shell did not

The monorepo pinned a newer Node than the default on the Cloud Agent image. The environment **Build** reported success and the install step placed a matching major on disk under `/usr/local`, but the **agent session** shell still resolved an older Node on the search path. The toolchain was installed; the session was not using it. Other engineers described the same class of failure in a [forum thread on controlling PATH](https://forum.cursor.com/t/controlling-path-in-cursor-cloud-agents/158563): `$PATH` set at image build time did not carry into agent shell sessions, with staff pointing teams toward path configuration visible in the session rather than assuming the Build inherited it.

**Installing a tool during a Build is not the same as the session invoking that tool when it runs commands.** The same pattern shows up elsewhere: a compiler on the image, a language version in a project file, or a dependency tree on disk does not help if the shell your agent uses still points somewhere else.

## Cursor splits install from session start

Cursor's [Builds announcement](https://cursor.com/blog/builds) describes background **Builds** that prepare disk state (repos cloned, dependencies installed, the install script finished). When you start an agent, it boots from a successful Build, but the **start command still runs** when the session begins, for services that must be fresh. User secrets are added when the agent starts, not baked into the Build snapshot.

That matches a mental model that travels to other hosted agents that separate image build from session boot:

| Phase                                             | What gets prepared                                                             | What it proves                                              |
| ------------------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------- |
| Build (install / image preparation)               | Packages on disk, generated artifacts, runtimes written into the image         | A snapshot captured a successful install for a given commit |
| Session (start hooks, agent shell, dev processes) | Search path, services that must restart each run, credentials injected at boot | What this shell and its children actually use for this run  |

Exports and other install time state that never reached disk do not substitute for session startup. If you skip verification at session time, you are guessing.

## Green Build, wrong environment

A [Cursor forum report](https://forum.cursor.com/t/cloud-agents-ignore-the-active-team-environment-build-agents-boot-from-default-image-node-22-since-dec-2/179812) described the dashboard showing a succeeded team **Build** while new agents booted the default image with Node 22 and none of the install output. Cursor staff attributed that case to **environment scope** (agents started under a personal account skipping environments tied to the team), not to a missing path script in `start`.

I had seen the same surface pattern while debugging PATH in the same setup: a success signal on the Build and a wrong runtime underneath. The fix there was different: confirm **which environment and scope** the run used, not only whether a Build exists. Either way, I trust session evidence over dashboard status alone.

## What I changed in environment wiring

I split disk preparation from session bootstrap and added a small probe at session start: log which Node binary resolves and in what order directories appear on the path. I read that output before trusting installs, tests, or commits in the agent. When Git hooks matter, I also wait for hook infrastructure to become live before edits (a separate concern from the shim issues I wrote about in [Git said the commit succeeded. My hooks never ran.](https://dev.to/michaeltruong/git-said-the-commit-succeeded-my-hooks-never-ran-49e2)). After I change how the environment is built or started, I treat the next agent run like a new deploy and validate on a fresh session instead of assuming the last succeeded Build still defines disk and scope.

The scripts are project specific. The habit is not: read evidence from the running session, not from the last preparation step that reported success.

## Trust what ran, not what last built cleanly

When symptoms smell like toolchain or bootstrap drift, I look for runtime evidence in whatever form the platform gives me: shell output, start logs, attached run metadata, a health check. Node was my sharp example; your stack might expose a Python virtualenv, a pinned JDK, or a container tag. The check is whether policy matches what actually executes, and whether startup finished wiring secrets, sidecars, or local services before commands run.

That pass is cheap. It has saved me from long model debugging sessions that were really environment drift. When the runtime looks sound and the agent still misbehaves, I move on to instruction quality, context, and model behaviour like any other bug hunt.

**Takeaway:** A successful environment build doesn't guarantee that an agent is using the environment you prepared. I now check what the agent is actually running before assuming the problem lies with the model.
