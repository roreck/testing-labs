# -*- coding: utf-8 -*-
"""Друкує дерево плану JMeter (.jmx): py tools/jmx_tree.py Lab4/espreso_test_plan.jmx"""
import sys
import xml.etree.ElementTree as ET

sys.stdout.reconfigure(encoding="utf-8")


def walk(ht, depth):
    kids = list(ht)
    for i in range(0, len(kids), 2):
        el = kids[i]
        if el.get("testclass") is None:
            continue
        mark = "" if el.get("enabled", "true") == "true" else "  [вимкнено]"
        print("    " * depth + f"{el.get('testname')}  ({el.get('testclass')}){mark}")
        if i + 1 < len(kids) and kids[i + 1].tag == "hashTree":
            walk(kids[i + 1], depth + 1)


walk(ET.parse(sys.argv[1]).getroot().find("hashTree"), 0)
