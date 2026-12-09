# Task: Zeilenenden vereinheitlichen (`.gitattributes`)

**Herkunft:** Commit BX-1 · **Betrifft:** ganzes Repository

Git warnt bei neuen Dateien „LF will be replaced by CRLF“. Ohne `.gitattributes` hängen die Zeilenenden davon ab, wie Git auf dem jeweiligen Rechner eingestellt ist.

- [ ] `.gitattributes` mit `* text=auto eol=lf` anlegen
- [ ] einmal `git add --renormalize .` in einem eigenen Commit
