"""Exporta o conteúdo do banco SQLite da versão .NET para JSON (site/data/content).

Uso único na migração: python site/scripts/export-sqlite.py <caminho do karatepedia.db>
Contas de usuário e organizações não são exportadas.
"""
import json
import re
import sqlite3
import sys
from pathlib import Path

DB = Path(sys.argv[1] if len(sys.argv) > 1 else "src/Karatepedia.Web/karatepedia.db")
OUT = Path(__file__).resolve().parent.parent / "data" / "content"

INT_ENUMS = {
    "ReviewStatus": ["draft", "pendingReview", "reviewed"],
    "Reliability": {1: "primary", 2: "technicalReference", 3: "historical", 4: "complementary"},
    ("Masters", "Era"): {1: "okinawa", 2: "foundation", 3: "jkaFounders", 4: "international", 5: "styleFounders"},
    ("HistoryEvents", "Era"): {1: "okinawa", 2: "japan", 3: "modern"},
    ("Precepts", "Set"): {1: "dojoKun", 2: "nijuKun"},
    ("CompetitionRules", "Book"): {1: "wkf", 2: "jka"},
    ("CompetitionRules", "Topic"): {1: "general", 2: "kumite", 3: "kata", 4: "penalties"},
    ("Styles", "Lineage"): {1: "shuriTe", 2: "nahaTe", 3: "both", 4: "chinese"},
}

GROUPED = ("Name", "Term", "Picture", "Video")
SKIP = {"ReviewedBy"}


def camel(name: str) -> str:
    return name[:1].lower() + name[1:]


def enum_text(value: str) -> str:
    """Enum gravado como texto ("FootWeapons") vira camelCase ("footWeapons")."""
    return camel(value) if re.fullmatch(r"[A-Z][A-Za-z]*", value) else value


def convert(table: str, row: dict) -> dict:
    out: dict = {}
    groups: dict = {}
    for key, value in row.items():
        if key in SKIP:
            continue
        prefix, _, rest = key.partition("_")
        if rest and prefix in GROUPED:
            groups.setdefault(camel(prefix), {})[camel(rest)] = value
            continue
        mapping = INT_ENUMS.get((table, key)) or INT_ENUMS.get(key)
        if mapping is not None and isinstance(value, int):
            value = mapping[value]
        elif key == "Id" or key.endswith("Id"):
            value = value.lower() if isinstance(value, str) else value
        elif isinstance(value, str) and value.startswith("[") and value.endswith("]"):
            try:
                value = json.loads(value)
            except json.JSONDecodeError:
                pass
        elif key.startswith("Is") and isinstance(value, int):
            value = bool(value)
        elif key in ("Category", "Group", "Kind", "Side", "Level", "Movement", "Era", "ReviewStatus", "Reliability", "Set", "Book", "Topic", "Lineage") and isinstance(value, str):
            value = enum_text(value)
        out[camel(key)] = value
    for name, group in groups.items():
        if name == "video":
            group = {k: (bool(v) if k == "isVertical" and v is not None else v) for k, v in group.items()}
        out[name] = group if any(v is not None for v in group.values()) else None
    return out


def rows(con, table, order=None):
    cur = con.execute(f'select * from "{table}"' + (f" order by {order}" if order else ""))
    cols = [c[0] for c in cur.description]
    return [dict(zip(cols, r)) for r in cur.fetchall()]


def citations(con, table):
    by_owner: dict = {}
    for r in rows(con, table, "Id"):
        by_owner.setdefault(r["OwnerId"].lower(), []).append({"sourceId": r["SourceId"].lower(), "locator": r["Locator"]})
    return by_owner


def main():
    con = sqlite3.connect(DB)
    OUT.mkdir(parents=True, exist_ok=True)

    def export(name, table, order, cite_table=None, children=None):
        cites = citations(con, cite_table) if cite_table else {}
        items = []
        for r in rows(con, table, order):
            item = convert(table, r)
            if cite_table:
                item["citations"] = cites.get(item["id"], [])
            if children:
                child_table, fk, child_order, key = children
                item[key] = [
                    {k: v for k, v in convert(child_table, c).items() if k not in ("id", camel(fk))}
                    for c in rows(con, child_table, child_order)
                    if c[fk].lower() == item["id"]
                ]
            items.append(item)
        (OUT / f"{name}.json").write_text(json.dumps(items, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"{name}: {len(items)}")

    export("sources", "Sources", "Title")
    export("styles", "Styles", '"Order"', "StyleCitations")
    export("techniques", "Techniques", "Slug", "TechniqueCitations")
    export("katas", "Katas", '"Group", LearningOrder', "KataCitations", ("KataMovements", "KataId", "Number", "movements"))
    export("glossary", "GlossaryTerms", 'Category, "Order"', "GlossaryTermCitations")
    export("masters", "Masters", 'Era, "Order"', "MasterCitations")
    export("history", "HistoryEvents", "Year", "HistoryEventCitations")
    export("precepts", "Precepts", '"Set", Number', "PreceptCitations")
    export("grading", "GradingRanks", '"Order"', "GradingRankCitations")
    export("kihon", "KihonDrills", '"Order"', "KihonCitations", ("KihonSteps", "DrillId", '"Order"', "steps"))
    export("kumite-forms", "KumiteForms", '"Order"', "KumiteFormCitations")
    export("kumite-requirements", "KumiteRequirements", '"Order"', "KumiteRequirementCitations")
    export("competition-rules", "CompetitionRules", 'Book, Topic, "Order"', "CompetitionRuleCitations")
    export("rule-comparisons", "RuleComparisons", '"Order"', "RuleComparisonCitations")


if __name__ == "__main__":
    main()
