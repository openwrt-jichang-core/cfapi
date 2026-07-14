#!/usr/bin/env python3
"""
Simple verification script to check if browser automation skill was properly updated
"""

import os
import re

def verify_skill_update():
    """Verify that the browser automation skill was properly updated"""
    
    skill_file = '/root/.openclaw/plugin-skills/browser-automation/SKILL.md'
    
    print("Verifying browser automation skill update...")
    
    # Check if the skill file exists
    if not os.path.exists(skill_file):
        print("✗ Skill file does not exist")
        return False
    
    # Read the skill file
    with open(skill_file, 'r') as f:
        content = f.read()
    
    # Check for key sections that were added
    required_sections = [
        "Enhanced Error Handling",
        "Best Practices",
        "improved error handling procedures",
        "additional best practices"
    ]
    
    all_found = True
    for section in required_sections:
        if section in content:
            print(f"✓ Found section: {section}")
        else:
            print(f"✗ Missing section: {section}")
            all_found = False
    
    # Check that original content is still there
    original_sections = [
        "Operating Loop",
        "Tab Hygiene",
        "Stale Ref Recovery",
        "Existing User Browser",
        "Google Meet Notes"
    ]
    
    for section in original_sections:
        if section in content:
            print(f"✓ Original section preserved: {section}")
        else:
            print(f"✗ Original section missing: {section}")
            all_found = False
    
    # Check file size to ensure it was updated
    file_size = os.path.getsize(skill_file)
    if file_size > 1000:  # Should be significantly larger now
        print(f"✓ Skill file size appropriate: {file_size} bytes")
    else:
        print(f"✗ Skill file may not have been updated properly: {file_size} bytes")
        all_found = False
    
    if all_found:
        print("\n✓ All verifications passed! The browser automation skill has been successfully updated.")
        return True
    else:
        print("\n✗ Some verifications failed.")
        return False

if __name__ == "__main__":
    success = verify_skill_update()
    exit(0 if success else 1)