"""Excel and CSV Exporter for DataPilot.

Produces sanitized, professional spreadsheets with safe formula injection guards.
"""

from __future__ import annotations

import io
from typing import Optional
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
import pandas as pd


class DatasetExporter:
    @staticmethod
    def sanitize_for_formula_injection(df: pd.DataFrame) -> pd.DataFrame:
        """Neutralizes formula injection by prefixing suspicious characters with an apostrophe."""
        sanitized_df = df.copy()
        formula_triggers = ("=", "+", "-", "@", "\t", "\r")

        for col in sanitized_df.columns:
            if pd.api.types.is_string_dtype(sanitized_df[col]) or pd.api.types.is_object_dtype(sanitized_df[col]):
                sanitized_df[col] = sanitized_df[col].astype(str).apply(
                    lambda val: f"'{val}" if isinstance(val, str) and val.startswith(formula_triggers) else val
                )
        return sanitized_df

    @staticmethod
    def export_excel(
        df: pd.DataFrame,
        summary_title: str = "DataPilot Cleaned Output",
        sheet_name: str = "Cleaned_Data",
    ) -> bytes:
        """Exports DataFrame to professionally styled Excel workbook in memory."""
        clean_df = DatasetExporter.sanitize_for_formula_injection(df)
        output = io.BytesIO()

        with pd.ExcelWriter(output, engine="openpyxl") as writer:
            clean_df.to_excel(writer, sheet_name=sheet_name, index=False)
            workbook = writer.book
            worksheet = writer.sheets[sheet_name]

            # Style header row (Dark obsidian with amber gold text)
            header_fill = PatternFill(start_color="18191F", end_color="18191F", fill_type="solid")
            header_font = Font(name="Calibri", size=11, bold=True, color="D97706")
            thin_border = Border(
                left=Side(style="thin", color="333333"),
                right=Side(style="thin", color="333333"),
                top=Side(style="thin", color="333333"),
                bottom=Side(style="thin", color="D97706"),
            )

            for col_idx in range(1, len(clean_df.columns) + 1):
                cell = worksheet.cell(row=1, column=col_idx)
                cell.fill = header_fill
                cell.font = header_font
                cell.alignment = Alignment(horizontal="left", vertical="center")
                cell.border = thin_border

                # Auto-adjust column width
                max_len = max(len(str(cell.value or "")), 10)
                col_letter = get_column_letter(col_idx)
                worksheet.column_dimensions[col_letter].width = max_len + 5

        output.seek(0)
        return output.getvalue()
