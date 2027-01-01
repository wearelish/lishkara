#!/bin/bash

echo "🚀 Lishkara - Quick Push to GitHub"
echo "==================================="
echo ""
echo "This will help you push to: https://github.com/wearelish/lishkara"
echo ""

# Check if gh is authenticated
if gh auth status &>/dev/null; then
    echo "✅ GitHub CLI is already authenticated!"
    echo ""
    read -p "Use existing GitHub CLI authentication? (y/n): " use_gh
    if [[ $use_gh == "y" || $use_gh == "Y" ]]; then
        GH_TOKEN=$(gh auth token)
        git remote remove origin 2>/dev/null
        git remote add origin https://${GH_TOKEN}@github.com/wearelish/lishkara.git
        echo ""
        echo "🚀 Pushing to GitHub..."
        git push -u origin main
        
        if [ $? -eq 0 ]; then
            echo ""
            echo "🎉 SUCCESS! Your code is now on GitHub!"
            echo ""
            echo "View at: https://github.com/wearelish/lishkara"
            echo ""
            echo "Next steps:"
            echo "  1. Deploy frontend: vercel.com"
            echo "  2. Deploy backend: render.com"
            echo "  3. Setup database: supabase.com"
        fi
        exit 0
    fi
fi

echo ""
echo "Choose authentication method:"
echo ""
echo "1) Personal Access Token (paste it here)"
echo "2) GitHub CLI Login (opens browser)"
echo ""
read -p "Choice (1 or 2): " choice

case $choice in
    1)
        echo ""
        echo "Get your token from: https://github.com/settings/tokens/new"
        echo "Make sure to select 'repo' scope"
        echo ""
        read -sp "Paste your Personal Access Token: " TOKEN
        echo ""
        
        if [ -z "$TOKEN" ]; then
            echo "❌ No token provided"
            exit 1
        fi
        
        echo ""
        echo "🔧 Configuring remote with token..."
        git remote remove origin 2>/dev/null
        git remote add origin https://${TOKEN}@github.com/wearelish/lishkara.git
        
        echo "🚀 Pushing to GitHub..."
        git push -u origin main
        
        if [ $? -eq 0 ]; then
            echo ""
            echo "🎉 SUCCESS! Your code is now on GitHub!"
            echo ""
            echo "View at: https://github.com/wearelish/lishkara"
            echo ""
            echo "Next steps:"
            echo "  1. Deploy frontend to Vercel: vercel.com"
            echo "  2. Deploy backend to Render: render.com"
            echo "  3. Setup database on Supabase: supabase.com"
        else
            echo ""
            echo "❌ Push failed. Please check:"
            echo "  - Token is valid and has 'repo' scope"
            echo "  - You have access to wearelish/lishkara"
            echo "  - Token is not expired"
        fi
        ;;
        
    2)
        echo ""
        echo "🔐 Starting GitHub CLI authentication..."
        echo "A browser window will open for you to login"
        echo ""
        gh auth login
        
        if [ $? -eq 0 ]; then
            echo ""
            GH_TOKEN=$(gh auth token)
            echo "🔧 Configuring remote..."
            git remote remove origin 2>/dev/null
            git remote add origin https://${GH_TOKEN}@github.com/wearelish/lishkara.git
            
            echo "🚀 Pushing to GitHub..."
            git push -u origin main
            
            if [ $? -eq 0 ]; then
                echo ""
                echo "🎉 SUCCESS! Your code is now on GitHub!"
                echo ""
                echo "View at: https://github.com/wearelish/lishkara"
                echo ""
                echo "Next steps:"
                echo "  1. Deploy frontend to Vercel: vercel.com"
                echo "  2. Deploy backend to Render: render.com"
                echo "  3. Setup database on Supabase: supabase.com"
            fi
        else
            echo "❌ GitHub authentication failed"
            exit 1
        fi
        ;;
        
    *)
        echo "❌ Invalid choice"
        exit 1
        ;;
esac
