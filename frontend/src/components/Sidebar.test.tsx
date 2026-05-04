import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import Sidebar from "./Sidebar";
import type { FileNode } from "../lib/types";

const mockTree: FileNode[] = [
  { name: "story.md", path: "story.md", type: "file" },
  {
    name: "characters",
    path: "characters",
    type: "directory",
    children: [
      {
        name: "itachi",
        path: "characters/itachi",
        type: "directory",
        children: [
          { name: "profile.md", path: "characters/itachi/profile.md", type: "file" },
          { name: "psychology.md", path: "characters/itachi/psychology.md", type: "file" },
        ],
      },
    ],
  },
];

describe("Sidebar", () => {
  const defaultProps = {
    stories: ["uchiha-coup"],
    selectedStory: "uchiha-coup",
    fileTree: mockTree,
    selectedFile: null,
    onSelectStory: vi.fn(),
    onSelectFile: vi.fn(),
  };

  it("renders story list", () => {
    render(<Sidebar {...defaultProps} />);
    expect(screen.getByText("Uchiha Coup")).toBeInTheDocument();
  });

  it("renders file tree with top-level files", () => {
    render(<Sidebar {...defaultProps} />);
    expect(screen.getByText("Story")).toBeInTheDocument();
  });

  it("renders directory sections", () => {
    render(<Sidebar {...defaultProps} />);
    expect(screen.getByText("Characters")).toBeInTheDocument();
  });

  it("calls onSelectStory when story is clicked", () => {
    const onSelectStory = vi.fn();
    render(<Sidebar {...defaultProps} onSelectStory={onSelectStory} />);
    fireEvent.click(screen.getByText("Uchiha Coup"));
    expect(onSelectStory).toHaveBeenCalledWith("uchiha-coup");
  });

  it("calls onSelectFile when file is clicked", () => {
    const onSelectFile = vi.fn();
    render(<Sidebar {...defaultProps} onSelectFile={onSelectFile} />);
    fireEvent.click(screen.getByText("Story"));
    expect(onSelectFile).toHaveBeenCalledWith("story.md");
  });

  it("expands character directory to show nested files", () => {
    render(<Sidebar {...defaultProps} />);
    // Characters section is expanded by default
    expect(screen.getByText("Itachi")).toBeInTheDocument();
  });

  it("highlights selected story", () => {
    render(<Sidebar {...defaultProps} selectedStory="uchiha-coup" />);
    const storyButton = screen.getByText("Uchiha Coup");
    expect(storyButton.className).toContain("bg-neutral-200");
  });

  it("shows empty state when no stories", () => {
    render(<Sidebar {...defaultProps} stories={[]} />);
    expect(screen.getByText("No stories yet")).toBeInTheDocument();
  });
});
