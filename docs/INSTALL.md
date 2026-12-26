# Install GameForge AI

Claude Code: add the GitHub repository branch as a plugin marketplace, install gameforge-studio, then start Claude Code inside the game project. Node.js 22+ is required for its local MCP server.

Gemini CLI: clone the repository into a directory named gameforge-studio (the directory name matches the extension name), run npm install, then run gemini extensions install --path . from that directory. Restart Gemini CLI.

Browser-chat limitation: uploading skill instructions or creating a Gem does not automatically provide local file access. The executable filesystem and project operations target Claude Code and Gemini CLI with local MCP.

Run npm test and npm run validate. If an engine executable is missing, report the engine check as not run.

Claude Code first start: the launcher checks for the pinned MCP dependencies and installs them in the plugin directory only when missing. It suppresses installer output from MCP stdout and keeps it on stderr. A network connection is required for this first bootstrap; subsequent starts reuse the installed packages.
