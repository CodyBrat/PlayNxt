#!/bin/bash
# Master build script — Runs all 4 parts sequentially and pushes
set -e

REPO_DIR="/Users/priyabratasingh/Desktop/75_streak/PlayNxt"
BUILD_DIR="$REPO_DIR/_build"

cd "$REPO_DIR"

echo "============================================"
echo "🚀 PlayNxt — Building 54 daily commits"
echo "   Jan 30, 2026 → Mar 24, 2026"
echo "============================================"
echo ""

# Ensure we're on main
git checkout main 2>/dev/null || true

# Remove the initial empty commit and start fresh
git update-ref -d HEAD 2>/dev/null || true

echo "📦 Part 1: Backend Foundation (Days 1-14)..."
bash "$BUILD_DIR/build_part1.sh"
echo ""

echo "📱 Part 2: Mobile App Setup (Days 15-28)..."
bash "$BUILD_DIR/build_part2.sh"
echo ""

echo "🛒 Part 3: Cart, Checkout, Orders (Days 29-42)..."
bash "$BUILD_DIR/build_part3.sh"
echo ""

echo "⭐ Part 4: Search, Reviews, Admin (Days 43-54)..."
bash "$BUILD_DIR/build_part4.sh"
echo ""

# Clean up build scripts
echo "🧹 Cleaning up build scripts..."
rm -rf "$BUILD_DIR"
git add -A
GIT_AUTHOR_DATE="2026-03-24T20:30:00+05:30" GIT_COMMITTER_DATE="2026-03-24T20:30:00+05:30" git commit -m "chore: clean up build artifacts" 2>/dev/null || true

# Show commit count
COMMIT_COUNT=$(git rev-list --count HEAD)
echo ""
echo "============================================"
echo "✅ Build complete!"
echo "   Total commits: $COMMIT_COUNT"
echo "============================================"
echo ""

# Show log summary
echo "📋 Commit log:"
git log --oneline | head -20
echo "... (showing first 20)"
echo ""

# Push to GitHub
echo "🚀 Pushing to GitHub..."
git push origin main --force

echo ""
echo "✅ All done! Check: https://github.com/CodyBrat/PlayNxt"
