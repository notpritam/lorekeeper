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
  {
    name: "scenes",
    path: "scenes",
    type: "directory",
    children: [
      {
        name: "s01-the-dawn-patrol",
        path: "scenes/s01-the-dawn-patrol",
        type: "directory",
        children: [
          { name: "draft.md", path: "scenes/s01-the-dawn-patrol/draft.md", type: "file" },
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
    onCreateScene: vi.fn(),
    onCreateCharacter: vi.fn(),
    onCreateStory: vi.fn(),
    onOpenReader: vi.fn(),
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

  it("shows + button next to characters section", () => {
    render(<Sidebar {...defaultProps} />);
    const addButtons = screen.getAllByTitle(/New/);
    expect(addButtons.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByTitle("New character")).toBeInTheDocument();
  });

  it("shows + button next to scenes section", () => {
    render(<Sidebar {...defaultProps} />);
    expect(screen.getByTitle("New scene")).toBeInTheDocument();
  });

  it("calls onCreateScene when scenes + button clicked", () => {
    const onCreateScene = vi.fn();
    render(<Sidebar {...defaultProps} onCreateScene={onCreateScene} />);
    fireEvent.click(screen.getByTitle("New scene"));
    expect(onCreateScene).toHaveBeenCalled();
  });

  it("calls onCreateCharacter when characters + button clicked", () => {
    const onCreateCharacter = vi.fn();
    render(<Sidebar {...defaultProps} onCreateCharacter={onCreateCharacter} />);
    fireEvent.click(screen.getByTitle("New character"));
    expect(onCreateCharacter).toHaveBeenCalled();
  });

  it("shows read as story button when a story is selected", () => {
    render(<Sidebar {...defaultProps} />);
    expect(screen.getByText("Read as story")).toBeInTheDocument();
  });

  it("calls onOpenReader when read button clicked", () => {
    const onOpenReader = vi.fn();
    render(<Sidebar {...defaultProps} onOpenReader={onOpenReader} />);
    fireEvent.click(screen.getByText("Read as story"));
    expect(onOpenReader).toHaveBeenCalled();
  });

  it("shows + button next to stories section", () => {
    render(<Sidebar {...defaultProps} />);
    expect(screen.getByTitle("New story")).toBeInTheDocument();
  });

  it("calls onCreateStory when stories + button clicked", () => {
    const onCreateStory = vi.fn();
    render(<Sidebar {...defaultProps} onCreateStory={onCreateStory} />);
    fireEvent.click(screen.getByTitle("New story"));
    expect(onCreateStory).toHaveBeenCalled();
  });
});
