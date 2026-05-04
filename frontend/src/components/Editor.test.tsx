import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import Editor from "./Editor";

describe("Editor", () => {
  const defaultProps = {
    filePath: "characters/itachi/profile.md",
    content: "# Uchiha Itachi\n\nA test character profile with some words.",
    onSave: vi.fn().mockResolvedValue(undefined),
  };

  it("renders empty state when no file selected", () => {
    render(<Editor filePath={null} content="" onSave={vi.fn()} />);
    expect(screen.getByText("Select a file from the sidebar")).toBeInTheDocument();
  });

  it("renders file name from path", () => {
    render(<Editor {...defaultProps} />);
    expect(screen.getByText("Itachi / Profile")).toBeInTheDocument();
  });

  it("renders markdown content in view mode", () => {
    render(<Editor {...defaultProps} />);
    expect(screen.getByText("Uchiha Itachi")).toBeInTheDocument();
    expect(screen.getByText("A test character profile with some words.")).toBeInTheDocument();
  });

  it("shows word count", () => {
    render(<Editor {...defaultProps} />);
    expect(screen.getByText("10 words")).toBeInTheDocument();
  });

  it("switches to edit mode when Edit button clicked", () => {
    render(<Editor {...defaultProps} />);
    fireEvent.click(screen.getByText("Edit"));
    expect(screen.getByText("Editing")).toBeInTheDocument();
    expect(screen.getByRole("textbox")).toBeInTheDocument();
  });

  it("shows raw markdown in textarea when editing", () => {
    render(<Editor {...defaultProps} />);
    fireEvent.click(screen.getByText("Edit"));
    const textarea = screen.getByRole("textbox") as HTMLTextAreaElement;
    expect(textarea.value).toBe(defaultProps.content);
  });

  it("calls onSave with updated content", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<Editor {...defaultProps} onSave={onSave} />);

    fireEvent.click(screen.getByText("Edit"));
    const textarea = screen.getByRole("textbox") as HTMLTextAreaElement;
    fireEvent.change(textarea, { target: { value: "# Updated Content" } });
    fireEvent.click(screen.getByText("Save"));

    expect(onSave).toHaveBeenCalledWith("# Updated Content");
  });

  it("cancel reverts to original content", () => {
    render(<Editor {...defaultProps} />);
    fireEvent.click(screen.getByText("Edit"));

    const textarea = screen.getByRole("textbox") as HTMLTextAreaElement;
    fireEvent.change(textarea, { target: { value: "changed" } });
    fireEvent.click(screen.getByText("Cancel"));

    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.getByText("Uchiha Itachi")).toBeInTheDocument();
  });
});
