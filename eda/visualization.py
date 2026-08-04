"""
=========================================================
Visualization Module
Major Project: Malnutrition Risk Mapping & Intervention
=========================================================

Author : Charandeep K S

Description:
Reusable visualization functions for EDA.
=========================================================
"""

import os
import matplotlib.pyplot as plt
import seaborn as sns

# Professional style
sns.set_style("whitegrid")


# =========================================================
# Create Output Folder
# =========================================================

def create_output_folder(folder_path):
    os.makedirs(folder_path, exist_ok=True)


# =========================================================
# Save Plot
# =========================================================

def save_plot(folder_path, file_name):

    create_output_folder(folder_path)

    full_path = os.path.join(folder_path, file_name)

    plt.tight_layout()
    plt.savefig(full_path, dpi=300, bbox_inches="tight")

    print(f"Saved : {full_path}")

    plt.close()


# =========================================================
# Bar Chart
# =========================================================

def plot_bar_chart(
    data,
    title,
    xlabel,
    ylabel,
    save_folder,
    file_name
):

    plt.figure(figsize=(8,5))

    sns.barplot(
        x=data.index,
        y=data.values,
        palette="viridis"
    )

    plt.title(title, fontsize=15, fontweight="bold")
    plt.xlabel(xlabel)
    plt.ylabel(ylabel)

    save_plot(save_folder, file_name)


# =========================================================
# Pie Chart
# =========================================================

def plot_pie_chart(
    data,
    title,
    save_folder,
    file_name
):

    plt.figure(figsize=(7,7))

    plt.pie(
        data.values,
        labels=data.index,
        autopct="%1.1f%%",
        startangle=90
    )

    plt.title(title)

    save_plot(save_folder, file_name)


# =========================================================
# Histogram
# =========================================================

def plot_histogram(
    column,
    title,
    xlabel,
    save_folder,
    file_name
):

    plt.figure(figsize=(8,5))

    sns.histplot(
        column.dropna(),
        bins=30,
        kde=True,
        color="royalblue"
    )

    plt.title(title, fontsize=15, fontweight="bold")
    plt.xlabel(xlabel)
    plt.ylabel("Frequency")

    save_plot(save_folder, file_name)


# =========================================================
# Box Plot
# =========================================================

def plot_boxplot(
    column,
    title,
    ylabel,
    save_folder,
    file_name
):

    plt.figure(figsize=(6,5))

    sns.boxplot(
        y=column.dropna(),
        color="orange"
    )

    plt.title(title, fontsize=15, fontweight="bold")
    plt.ylabel(ylabel)

    save_plot(save_folder, file_name)


# =========================================================
# Scatter Plot
# =========================================================

def plot_scatter(
    x,
    y,
    title,
    xlabel,
    ylabel,
    save_folder,
    file_name
):

    plt.figure(figsize=(8,6))

    sns.scatterplot(
        x=x,
        y=y,
        alpha=0.6
    )

    plt.title(title, fontsize=15, fontweight="bold")
    plt.xlabel(xlabel)
    plt.ylabel(ylabel)

    save_plot(save_folder, file_name)


# =========================================================
# Line Plot
# =========================================================

def plot_line(
    x,
    y,
    title,
    xlabel,
    ylabel,
    save_folder,
    file_name
):

    plt.figure(figsize=(8,5))

    plt.plot(
        x,
        y,
        linewidth=2,
        marker="o"
    )

    plt.title(title, fontsize=15, fontweight="bold")
    plt.xlabel(xlabel)
    plt.ylabel(ylabel)

    save_plot(save_folder, file_name)


# =========================================================
# Count Plot
# =========================================================

def plot_countplot(
    dataframe,
    column,
    title,
    xlabel,
    ylabel,
    save_folder,
    file_name
):

    plt.figure(figsize=(8,5))

    sns.countplot(
        x=column,
        data=dataframe,
        palette="Set2"
    )

    plt.title(title, fontsize=15, fontweight="bold")
    plt.xlabel(xlabel)
    plt.ylabel(ylabel)

    save_plot(save_folder, file_name)


# =========================================================
# Correlation Heatmap
# =========================================================

def plot_heatmap(
    dataframe,
    title,
    save_folder,
    file_name
):

    plt.figure(figsize=(10,8))

    corr = dataframe.corr(numeric_only=True)

    sns.heatmap(
        corr,
        cmap="coolwarm",
        annot=True,
        fmt=".2f"
    )

    plt.title(title, fontsize=15, fontweight="bold")

    save_plot(save_folder, file_name)


# =========================================================
# Module Test
# =========================================================

if __name__ == "__main__":

    print("="*60)
    print("Visualization Module Loaded Successfully")
    print("="*60)