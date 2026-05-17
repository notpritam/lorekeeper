import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import AiPanel from "./AiPanel";

describe("AiPanel", () => {
  const defaultProps = {
    filePath: null,
    story: "uchiha-coup",
    onRefreshTree: vi.fn(),
  };

  it("shows prompt when no story is selected", () => {
    render(<AiPanel filePath={null} story={null} onRefreshTree={vi.fn()} />);
    expect(
      screen.getByText("Select a story to start the AI assistant")
    ).toBeInTheDocument();
  });

  it("shows story name in header", () => {
    render(<AiPanel {...defaultProps} />);
    expect(screen.getByText("uchiha-coup")).toBeInTheDocument();
    expect(screen.getByText("AI Assistant")).toBeInTheDocument();
  });

  it("shows quick actions when no messages", () => {
    render(<AiPanel {...defaultProps} />);
    expect(screen.getByText("Write next scene")).toBeInTheDocument();
    expect(screen.getByText("Check consistency")).toBeInTheDocument();
    expect(screen.getByText("Update state files")).toBeInTheDocument();
    expect(screen.getByText("Suggest what happens next")).toBeInTheDocument();
  });

  it("shows current file context when file is selected", () => {
    render(<AiPanel {...defaultProps} filePath="characters/itachi/profile.md" />);
    expect(screen.getByText("characters/itachi/profile.md")).toBeInTheDocument();
  });

  it("has input and send button", () => {
    render(<AiPanel {...defaultProps} />);
    expect(
      screen.getByPlaceholderText("Ask about your story...")
    ).toBeInTheDocument();
    expect(screen.getByText("Send")).toBeInTheDocument();
  });

  it("has note mode toggle", () => {
    render(<AiPanel {...defaultProps} />);
    const noteButton = screen.getByText("Note");
    expect(noteButton).toBeInTheDocument();
    fireEvent.click(noteButton);
    expect(
      screen.getByPlaceholderText(
        "Write a note (plot feedback, issues, ideas)..."
      )
    ).toBeInTheDocument();
    expect(screen.getByText("Save")).toBeInTheDocument();
    expect(screen.getByText("Chat")).toBeInTheDocument();
  });

  it("send button is disabled when input is empty", () => {
    render(<AiPanel {...defaultProps} />);
    const sendButton = screen.getByText("Send");
    expect(sendButton).toBeDisabled();
  });

  it("send button is enabled when input has text", () => {
    render(<AiPanel {...defaultProps} />);
    const input = screen.getByPlaceholderText("Ask about your story...");
    fireEvent.change(input, { target: { value: "Write scene 2" } });
    const sendButton = screen.getByText("Send");
    expect(sendButton).not.toBeDisabled();
  });
});
