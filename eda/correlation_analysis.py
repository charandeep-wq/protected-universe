"""
=========================================================
Correlation Analysis Module
Major Project: Malnutrition Risk Mapping & Intervention
=========================================================

Author      : Charandeep K S
Description :
This module performs correlation analysis on numerical
features and generates a high-quality heatmap.
=========================================================
"""

import os
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt


class CorrelationAnalyzer:
    """
    Professional correlation analysis class.
    """

    def __init__(self, dataframe):
        self.df = dataframe.copy()

    def get_numeric_data(self):
        """
        Returns only numeric columns.
        """
        return self.df.select_dtypes(include=[np.number])

    def correlation_matrix(self):
        """
        Computes Pearson correlation matrix.
        """
        numeric_df = self.get_numeric_data()

        if numeric_df.empty:
            raise ValueError("No numeric columns found.")

        return numeric_df.corr()

    def print_correlation_matrix(self):
        """
        Prints correlation matrix.
        """
        print("\n")
        print("=" * 70)
        print("CORRELATION MATRIX")
        print("=" * 70)

        print(self.correlation_matrix())

    def strongest_correlations(self, top_n=10):
        """
        Prints strongest feature correlations.
        """

        corr = self.correlation_matrix().abs()

        mask = np.triu(np.ones_like(corr, dtype=bool))

        upper = corr.where(~mask)

        strongest = (
            upper.stack()
            .sort_values(ascending=False)
            .head(top_n)
        )

        print("\n")
        print("=" * 70)
        print("TOP FEATURE CORRELATIONS")
        print("=" * 70)

        print(strongest)

    def plot_heatmap(
        self,
        save_folder,
        file_name="correlation_heatmap.png"
    ):
        """
        Generates professional heatmap.
        """

        corr = self.correlation_matrix()

        os.makedirs(save_folder, exist_ok=True)

        plt.figure(figsize=(12, 10))

        image = plt.imshow(
            corr,
            cmap="coolwarm",
            interpolation="nearest",
            aspect="auto"
        )

        plt.colorbar(image)

        plt.xticks(
            range(len(corr.columns)),
            corr.columns,
            rotation=90,
            fontsize=8
        )

        plt.yticks(
            range(len(corr.columns)),
            corr.columns,
            fontsize=8
        )

        plt.title(
            "Correlation Heatmap",
            fontsize=16,
            fontweight="bold"
        )

        plt.tight_layout()

        output_path = os.path.join(
            save_folder,
            file_name
        )

        plt.savefig(
            output_path,
            dpi=300,
            bbox_inches="tight"
        )

        print(f"\nHeatmap saved successfully:")
        print(output_path)

        plt.show()
        plt.close()


if __name__ == "__main__":

    print("=" * 70)
    print("Correlation Analysis Module Loaded Successfully")
    print("=" * 70)