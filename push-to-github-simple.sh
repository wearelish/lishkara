#!/bin/bash

echo "🚀 Push Lishkara to GitHub"
echo "=========================="
echo ""
echo "Repository: https://github.com/wearelish/lishkara"
echo ""
echo "⚠️  You need to authenticate with 'wearelish' account"
echo ""
echo "Choose authentication method:"
echo ""
echo "1) I have a Personal Access Token"
echo "2) Install GitHub CLI and login"
echo "3) Use SSH key"
echo "4) Show me detailed instructions"
echo ""
read -p "Choice (1-4): " choice

case $choice in
  1)
    echo ""
    read -p "Paste your GitHub token (starts with ghp_): " TOKEN
    if [ -z "$TOKEN" ]; then
      echo "❌ No token provided"
      exit 1
    fi
    echo ""
    echo "Configuring remote with token..."
    git remote remove origin 2>/dev/null
    git remote add origin https://${TOKEN}@github.com/wearelish/lishkara.git
    echo "Pushing to GitHub..."
    git push -u origin main
    if [ $? -eq 0 ]; then
      echo ""
      echo "✅ SUCCESS! View at: https://github.com/wearelish/lishkara"
    fi
    ;;
    
  2)
    echo ""
    echo "Installing GitHub CLI..."
    brew install gh
    echo ""
    echo "Starting GitHub authentication..."
    gh auth login
    echo ""
    echo "Configuring remote..."
    git remote remove origin 2>/dev/null
    git remote add origin https://github.com/wearelish/lishkara.git
    echo "Pushing to GitHub..."
    git push -u origin main
    if [ $? -eq 0 ]; then
      echo ""
      echo "✅ SUCCESS! View at: https://github.com/wearelish/lishkara"
    fi
    ;;
    
  3)
    echo ""
    if [ ! -f ~/.ssh/id_ed25519.pub ]; then
      echo "Generating SSH key..."
      ssh-keygen -t ed25519 -C "lishkara@wearelish"
      eval "$(ssh-agent -s)"
      ssh-add ~/.ssh/id_ed25519
    fi
    echo ""
    echo "📋 Copy this SSH public key:"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    cat ~/.ssh/id_ed25519.pub
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    echo "1. Go to: https://github.com/settings/keys"
    echo "2. Click 'New SSH key'"
    echo "3. Paste the key above"
    echo "4. Click 'Add SSH key'"
    echo ""
    read -p "Press Enter after adding the key to GitHub..."
    echo ""
    git remote remove origin 2>/dev/null
    git remote add origin git@github.com:wearelish/lishkara.git
    echo "Pushing to GitHub..."
    git push -u origin main
    if [ $? -eq 0 ]; then
      echo ""
      echo "✅ SUCCESS! View at: https://github.com/wearelish/lishkara"
    fi
    ;;
    
  4)
    echo ""
    echo "📖 Opening detailed instructions..."
    if [ -f PUSH_TO_GITHUB.md ]; then
      cat PUSH_TO_GITHUB.md
    else
      echo "See PUSH_TO_GITHUB.md for detailed instructions"
    fi
    ;;
    
  *)
    echo "❌ Invalid choice"
    exit 1
    ;;
esac
