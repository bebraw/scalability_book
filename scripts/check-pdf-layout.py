# /// script
# dependencies = ["pypdf==7.4.0"]
# ///
"""Find page breaks inside tables and captioned figures in the tagged reading PDF."""

import argparse
from collections import Counter

from pypdf import PdfReader


def check_layout(reader):
    page_numbers = {
        page.indirect_reference.idnum: number
        for number, page in enumerate(reader.pages, 1)
    }
    counts = Counter()
    issues = []

    def visit(reference):
        # Chromium tags a figure and its SVG separately. Count the enclosing
        # figure with the caption, including pages referenced by its children.
        node = reference.get_object()
        if not isinstance(node, dict):
            return set()
        pages = set()
        if "/Pg" in node:
            pages.add(page_numbers[node.raw_get("/Pg").idnum])
        children = node.get("/K", [])
        if not isinstance(children, list):
            children = [children]
        captioned = False
        for child in children:
            item = child.get_object()
            if isinstance(item, dict) and item.get("/S") == "/Caption":
                captioned = True
            pages.update(visit(item))

        role = node.get("/S")
        if role == "/Table" or (role == "/Figure" and captioned):
            counts[role] += 1
            if len(pages) != 1:
                location = ", ".join(map(str, sorted(pages))) or "unknown"
                issues.append(f"{role[1:]} #{counts[role]}: pages {location}")
        return pages

    if "/StructTreeRoot" not in reader.root_object:
        raise SystemExit("Missing PDF structure tree. Export with tagging enabled.")
    visit(reader.root_object["/StructTreeRoot"])
    for role in ("/Table", "/Figure"):
        if not counts[role]:
            issues.append(f"No {role[1:]} elements found; check the export tags.")
    print(f"{len(reader.pages)} pages, {counts['/Table']} tables, "
          f"{counts['/Figure']} captioned figures, {len(issues)} to review.")
    for issue in issues:
        print(issue)
    return bool(issues)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "pdf", nargs="?", default="output/pdf/elements-of-scalable-web-development.pdf"
    )
    raise SystemExit(check_layout(PdfReader(parser.parse_args().pdf)))
