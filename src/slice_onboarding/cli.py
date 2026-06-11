"""Command-line entrypoint for the onboarding pipeline."""

from __future__ import annotations

import argparse
import sys

from slice_onboarding.catalog.cfs_catalog import SAMPLE_SOURCES, SourceDocument
from slice_onboarding.pipeline import OnboardingPipeline


def _run_text(text: str, title: str) -> int:
    pipeline = OnboardingPipeline()
    source = SourceDocument(source_id="SRC-CLI", title=title, text=text, origin="cli")
    result = pipeline.onboard_source(source)
    for r in result.results:
        print(f"== {r.offer.cfs_id} :: {r.offer.name.value} ==")
        print(f"  source class : {r.source_class.category} ({r.source_class.confidence})")
        print(f"  vertical     : {r.offer.target_vertical.value if r.offer.target_vertical else None}")
        print(f"  slice_type   : {r.offer.slice_type.value if r.offer.slice_type else None}")
        print("  SLOs         :")
        for slo in r.offer.slos:
            q = f"{slo.field.quantitative_value}{slo.field.unit or ''}" if slo.is_quantitative else "qualitative"
            print(f"    - {slo.kind.value}: {slo.field.value!r} [{slo.field.status.value}/{q}]")
        print("  candidate NST:")
        for m in r.offer.candidate_nst:
            print(f"    - {m.nst_id} (score={m.score})")
        print(f"  SHACL conforms: {r.shacl.conforms}")
        print(f"  onboarded     : {r.onboarded}")
        print(f"  metrics       : grounded={r.metrics.grounded_ratio} "
              f"hallucinations={r.metrics.hallucination_count}")
        print()
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Slice-as-a-Service onboarding pipeline")
    parser.add_argument("--text", help="Free-text CFS source to onboard")
    parser.add_argument("--title", default="CLI offer", help="Title for --text source")
    parser.add_argument("--samples", action="store_true", help="Run the built-in sample sources")
    args = parser.parse_args(argv)

    if args.text:
        return _run_text(args.text, args.title)

    if args.samples or not args.text:
        pipeline = OnboardingPipeline()
        for source in SAMPLE_SOURCES:
            res = pipeline.onboard_source(source)
            for r in res.results:
                nst = ", ".join(f"{m.nst_id}({m.score})" for m in r.offer.candidate_nst)
                print(f"{r.offer.cfs_id}: {r.offer.name.value} -> [{nst}] "
                      f"| SHACL={r.shacl.conforms} onboarded={r.onboarded}")
        print(f"\nCFS catalog now holds {len(pipeline.cfs_catalog)} offers.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
