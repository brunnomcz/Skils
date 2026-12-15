# Skills

Coleção de skills para o Claude Code.

| Skill | O que faz | Origem |
|---|---|---|
| [claude-video](claude-video/) | Motion graphics com acabamento de estúdio, em português (galeria de estilos, HTML + GSAP, render com HyperFrames) | [felpborges/claude-video](https://github.com/felpborges/claude-video) (MIT), commit ee3dc31 |

## Instalar uma skill na sua máquina

Copie a pasta da skill para `~/.claude/skills/`. Por exemplo, para o claude-video (Mac, Linux ou Git Bash no Windows):

```bash
git clone --depth 1 https://github.com/brunnomcz/Skils /tmp/skils
mkdir -p ~/.claude/skills
cp -r /tmp/skils/claude-video ~/.claude/skills/claude-video
chmod +x ~/.claude/skills/claude-video/scripts/*.sh
bash ~/.claude/skills/claude-video/scripts/checar.sh
```

Depois abra uma conversa nova no Claude Code e diga "faz um motion graphic pra mim".
