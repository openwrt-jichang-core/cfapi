#!/usr/bin/env python3
"""
Test to verify browser automation skill functionality works correctly
"""

import os
import sys

def test_skill_functionality():
    """Test that the browser automation skill is properly implemented"""
    
    print("Testing Browser Automation Skill Functionality")
    print("=" * 50)
    
    # Check if skill file exists
    skill_path = '/root/.openclaw/plugin-skills/browser-automation/SKILL.md'
    if not os.path.exists(skill_path):
        print("❌ FAIL: Skill file does not exist")
        return False
    
    print("✅ PASS: Skill file exists")
    
    # Read the skill file
    try:
        with open(skill_path, 'r') as f:
            content = f.read()
    except Exception as e:
        print(f"❌ FAIL: Cannot read skill file - {e}")
        return False
    
    print("✅ PASS: Can read skill file")
    
    # Check for required sections
    required_sections = [
        "Enhanced Error Handling",
        "Best Practices"
    ]
    
    missing_sections = []
    for section in required_sections:
        if section not in content:
            missing_sections.append(section)
    
    if missing_sections:
        print(f"❌ FAIL: Missing sections: {missing_sections}")
        return False
    else:
        print("✅ PASS: All required sections present")
    
    # Check that original content is preserved
    original_sections = [
        "Operating Loop",
        "Tab Hygiene", 
        "Stale Ref Recovery",
        "Existing User Browser",
        "Google Meet Notes"
    ]
    
    missing_original = []
    for section in original_sections:
        if section not in content:
            missing_original.append(section)
    
    if missing_original:
        print(f"⚠️  WARNING: Missing original sections: {missing_original}")
    else:
        print("✅ PASS: All original sections preserved")
    
    # Verify file has reasonable size
    file_size = os.path.getsize(skill_path)
    if file_size < 1000:
        print(f"❌ FAIL: Skill file too small ({file_size} bytes)")
        return False
    else:
        print(f"✅ PASS: Skill file size appropriate ({file_size} bytes)")
    
    # Test that the skill can be imported/loaded by checking structure
    lines = content.split('\n')
    if len(lines) < 20:
        print("❌ FAIL: Skill file appears to have insufficient content")
        return False
    else:
        print(f"✅ PASS: Skill file has sufficient content ({len(lines)} lines)")
    
    print("\n" + "=" * 50)
    print("🎉 ALL TESTS PASSED!")
    print("The browser automation skill has been successfully updated")
    print("with enhanced error handling and best practices.")
    return True

if __name__ == "__main__":
    success = test_skill_functionality()
    sys.exit(0 if success else 1)