# Publishing to GitHub - Step by Step Guide

Follow these steps to publish your SIPp MCP Server to GitHub.

## Step 1: Create a GitHub Repository

### Option A: Using GitHub Website

1. Go to [github.com](https://github.com) and log in
2. Click the **+** icon in the top-right corner
3. Select **New repository**
4. Fill in the details:
   - **Repository name**: `sipp-mcp-server`
   - **Description**: `Model Context Protocol server for SIPp - SIP protocol testing`
   - **Visibility**: Choose Public (recommended for sharing) or Private
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
5. Click **Create repository**

### Option B: Using GitHub CLI

```bash
# Install GitHub CLI if not already installed
# Windows: winget install GitHub.cli
# macOS: brew install gh

# Login to GitHub
gh auth login

# Create repository
gh repo create sipp-mcp-server --public --source=. --description="Model Context Protocol server for SIPp"
```

## Step 2: Connect Your Local Repository

After creating the repository on GitHub, you'll see a page with commands. Use these:

```bash
# Add GitHub as remote origin (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/sipp-mcp-server.git

# Verify remote was added
git remote -v

# Push to GitHub
git push -u origin master
```

Alternatively, if using SSH:
```bash
git remote add origin git@github.com:YOUR_USERNAME/sipp-mcp-server.git
git push -u origin master
```

## Step 3: Verify on GitHub

1. Go to `https://github.com/YOUR_USERNAME/sipp-mcp-server`
2. You should see all your files
3. The README.md will be displayed on the repository homepage

## Step 4: Configure Repository Settings

### Add Topics

1. Go to your repository on GitHub
2. Click on the **⚙️ gear icon** next to "About" (top-right)
3. Add topics:
   - `mcp`
   - `model-context-protocol`
   - `sipp`
   - `sip-testing`
   - `sip`
   - `voip`
   - `testing-tools`
   - `typescript`
4. Click **Save changes**

### Enable Discussions (Optional)

1. Go to **Settings** → **General**
2. Scroll to **Features**
3. Check **Discussions**
4. Click **Set up discussions**

### Add GitHub Pages (Optional - for documentation)

1. Go to **Settings** → **Pages**
2. Under **Source**, select `master` branch
3. Select `/ (root)` folder
4. Click **Save**

## Step 5: Create Release (Optional)

1. Go to **Releases** (right sidebar)
2. Click **Create a new release**
3. Click **Choose a tag** and type `v1.0.0`
4. **Release title**: `v1.0.0 - Initial Release`
5. **Description**:
   ```markdown
   ## Initial Release
   
   First stable release of SIPp MCP Server!
   
   ### Features
   - Run SIPp scenarios (UAC/UAS modes)
   - Create custom XML scenario files
   - Parse SIPp statistics
   - Check SIPp installation
   
   ### Installation
   See [README.md](https://github.com/YOUR_USERNAME/sipp-mcp-server#quick-start)
   ```
6. Click **Publish release**

## Step 6: Update README with Your Username

After pushing to GitHub, update the README.md to replace placeholder links:

1. Find and replace `YOUR_USERNAME` with your actual GitHub username in:
   - README.md
   - CONTRIBUTING.md

```bash
# On macOS/Linux
sed -i 's/YOUR_USERNAME/your-actual-username/g' README.md CONTRIBUTING.md

# On Windows (PowerShell)
(Get-Content README.md) -replace 'YOUR_USERNAME', 'your-actual-username' | Set-Content README.md
(Get-Content CONTRIBUTING.md) -replace 'YOUR_USERNAME', 'your-actual-username' | Set-Content CONTRIBUTING.md

# Commit and push the changes
git add README.md CONTRIBUTING.md
git commit -m "Update GitHub username in documentation"
git push
```

## Step 7: Share Your Project

### Option 1: Submit to MCP Registry

1. Go to [MCP Registry](https://github.com/modelcontextprotocol/servers)
2. Fork the repository
3. Add your server to the list in README.md
4. Submit a pull request

### Option 2: Share on Social Media

Example tweet/post:
```
🎉 Just published a Model Context Protocol server for SIPp testing!

Now you can run SIP protocol tests directly from @AnthropicAI Claude or @github Copilot.

✨ Features:
- Run SIPp scenarios
- Create custom test files
- Analyze results
- Full MCP integration

Check it out: https://github.com/YOUR_USERNAME/sipp-mcp-server

#MCP #SIPp #VoIP #Testing
```

### Option 3: Share in Communities

- [MCP Discord](https://discord.gg/modelcontextprotocol)
- Reddit: r/VoIP, r/programming
- Dev.to or Medium blog post
- LinkedIn post

## Step 8: Set Up Branch Protection (Optional)

For collaborative projects:

1. Go to **Settings** → **Branches**
2. Click **Add rule**
3. **Branch name pattern**: `master` or `main`
4. Enable:
   - ✅ Require pull request reviews before merging
   - ✅ Require status checks to pass
5. Click **Create**

## Installation URL for Users

After publishing, users can install your server with:

```bash
# Clone from GitHub
git clone https://github.com/YOUR_USERNAME/sipp-mcp-server.git
cd sipp-mcp-server
npm install
npm run build
```

Or add to their `claude_desktop_config.json`:
```json
{
  "mcpServers": {
    "sipp": {
      "command": "npx",
      "args": ["-y", "git+https://github.com/YOUR_USERNAME/sipp-mcp-server.git"]
    }
  }
}
```

## Next Steps

- ✅ Star your own repository
- ✅ Watch for issues and discussions
- ✅ Keep dependencies updated
- ✅ Respond to community feedback
- ✅ Add more features based on user requests

Congratulations! Your SIPp MCP Server is now live on GitHub! 🚀
