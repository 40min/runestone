/// <reference types="vitest/globals" />
/// <reference types="@testing-library/jest-dom" />
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from 'vitest';

// Mock the useVocabulary hook
vi.mock('../hooks/useVocabulary', () => ({
  default: vi.fn(),
  useVocabularyStats: vi.fn(() => ({
    stats: {
      words_in_learn_count: 3,
      words_skipped_count: 2,
      overall_words_count: 5,
      words_prioritized_count: 1,
    },
    loading: false,
    error: null,
    refetch: vi.fn(),
  })),
  useRecentVocabulary: vi.fn(() => ({
    recentVocabulary: [],
    loading: false,
    loadingMore: false,
    error: null,
    refetch: vi.fn(),
    loadMore: vi.fn(),
    hasMore: false,
    isEditModalOpen: false,
    editingItem: null,
    openEditModal: vi.fn(),
    closeEditModal: vi.fn(),
    updateVocabularyItem: vi.fn(),
    createVocabularyItem: vi.fn(),
    deleteVocabularyItem: vi.fn(),
    lookupVocabularyItem: vi.fn(),
  })),
  useVocabularyDistribution: vi.fn(() => ({ data: null, loading: false, error: null })),
}));

// Mock the useApi hook
vi.mock('../utils/api', () => ({
  useApi: vi.fn(() => ({
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    patch: vi.fn(),
    apiClient: vi.fn(),
  })),
}));

vi.mock("./AddEditVocabularyModal", () => ({
  default: ({
    open,
    onSave,
    onDelete,
    onLookup,
    onLookupFound,
  }: {
    open: boolean;
    onSave: (item: Record<string, unknown>) => Promise<void>;
    onDelete: () => Promise<void>;
    onLookup?: (wordPhrase: string) => Promise<unknown>;
    onLookupFound?: (item: Record<string, unknown>) => void;
  }) =>
    open ? (
      <div>
        <button type="button" onClick={() => void onSave({ word_phrase: "updated-word" })}>
          Mock Save
        </button>
        <button type="button" onClick={() => void onDelete()}>
          Mock Delete
        </button>
        <button type="button" onClick={() => void onLookup?.(" hej ")}>
          Mock Lookup
        </button>
        <button
          type="button"
          onClick={() =>
            onLookupFound?.({
              id: 11,
              word_phrase: "hej",
              translation: "hello",
            })
          }
        >
          Mock Lookup Found
        </button>
      </div>
    ) : null,
}));

// Track open prop and statsError of VocabularyStatsModal for assertion
let lastStatsModalOpen = false;
let lastStatsModalError: string | null = null;
vi.mock("./VocabularyStatsModal", () => ({
  default: ({ open, onClose, statsError }: { open: boolean; onClose: () => void; statsError: string | null }) => {
    lastStatsModalOpen = open;
    lastStatsModalError = statsError ?? null;
    return open ? (
      <div data-testid="stats-modal">
        {statsError && <p data-testid="stats-modal-error">{statsError}</p>}
        <button onClick={onClose}>Close Stats</button>
      </div>
    ) : null;
  },
}));


import VocabularyView from "./VocabularyView";
import { useRecentVocabulary, useVocabularyStats } from '../hooks/useVocabulary';
import { AuthProvider } from '../context/AuthContext';

const mockUseRecentVocabulary = vi.mocked(useRecentVocabulary);
const mockUseVocabularyStats = vi.mocked(useVocabularyStats);

const renderWithAuthProvider = (component: React.ReactElement) => {
  return render(
    <AuthProvider>
      {component}
    </AuthProvider>
  );
};

describe("VocabularyView", () => {
  beforeEach(() => {
    mockUseRecentVocabulary.mockClear();
    mockUseVocabularyStats.mockClear();
  });

  it("renders loading state on initial load", () => {
    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [],
      loading: true,
      error: null,
      refetch: vi.fn(),
      isEditModalOpen: false,
      editingItem: null,
      openEditModal: vi.fn(),
      closeEditModal: vi.fn(),
      updateVocabularyItem: vi.fn(),
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem: vi.fn(),
    });

    renderWithAuthProvider(<VocabularyView />);

    expect(screen.getByRole("progressbar")).toBeInTheDocument();
  });

  it("renders inline loading indicator after initial load", async () => {
    // Start with loading=true to simulate initial load
    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [],
      loading: true,
      error: null,
      refetch: vi.fn(),
      isEditModalOpen: false,
      editingItem: null,
      openEditModal: vi.fn(),
      closeEditModal: vi.fn(),
      updateVocabularyItem: vi.fn(),
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem: vi.fn(),
    });

    const { rerender } = renderWithAuthProvider(<VocabularyView />);

    // Should show full-page spinner during initial load
    expect(screen.getByRole("progressbar")).toBeInTheDocument();

    // Complete initial load with data
    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [{
        id: 1,
        user_id: 1,
        word_phrase: "hej",
        translation: "hello",
        example_phrase: null,
        extra_info: null,
        in_learn: false,
        priority_learn: 9,
        last_learned: null,
        learned_times: 0,
        created_at: "2023-10-27T10:00:00Z",
        updated_at: "2023-10-27T10:00:00Z",
      }],
      loading: false,
      error: null,
      refetch: vi.fn(),
      isEditModalOpen: false,
      editingItem: null,
      openEditModal: vi.fn(),
      closeEditModal: vi.fn(),
      updateVocabularyItem: vi.fn(),
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem: vi.fn(),
    });

    rerender(<VocabularyView />);

    // Wait for initial load to complete
    await waitFor(() => {
      expect(screen.getByText("hej")).toBeInTheDocument();
    });

    // Now simulate a search that triggers loading after initial load
    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [{
        id: 1,
        user_id: 1,
        word_phrase: "hej",
        translation: "hello",
        example_phrase: null,
        extra_info: null,
        in_learn: false,
        priority_learn: 9,
        last_learned: null,
        learned_times: 0,
        created_at: "2023-10-27T10:00:00Z",
        updated_at: "2023-10-27T10:00:00Z",
      }],
      loading: true,
      error: null,
      refetch: vi.fn(),
      isEditModalOpen: false,
      editingItem: null,
      openEditModal: vi.fn(),
      closeEditModal: vi.fn(),
      updateVocabularyItem: vi.fn(),
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem: vi.fn(),
    });

    rerender(<VocabularyView />);

    // Should show inline loading text, not full-page spinner
    await waitFor(() => {
      expect(screen.getByText("Loading...")).toBeInTheDocument();
      expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    });
  });

  it("shows inline loading indicator while loading more vocabulary", () => {
    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [{
        id: 1,
        user_id: 1,
        word_phrase: "hej",
        translation: "hello",
        example_phrase: null,
        extra_info: null,
        in_learn: false,
        priority_learn: 9,
        last_learned: null,
        learned_times: 0,
        created_at: "2023-10-27T10:00:00Z",
        updated_at: "2023-10-27T10:00:00Z",
      }],
      loading: false,
      loadingMore: true,
      error: null,
      refetch: vi.fn(),
      loadMore: vi.fn(),
      hasMore: true,
      isEditModalOpen: false,
      editingItem: null,
      openEditModal: vi.fn(),
      closeEditModal: vi.fn(),
      updateVocabularyItem: vi.fn(),
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
    });

    renderWithAuthProvider(<VocabularyView />);

    expect(screen.getByText("Loading more...")).toBeInTheDocument();
  });

  it("loads more vocabulary when the sentinel intersects", async () => {
    const loadMore = vi.fn().mockResolvedValue(undefined);
    let intersectionCallback:
      | ((entries: IntersectionObserverEntry[]) => void)
      | null = null;
    const observe = vi.fn();
    const disconnect = vi.fn();
    const originalIntersectionObserver = globalThis.IntersectionObserver;

    globalThis.IntersectionObserver = vi.fn((callback) => {
      intersectionCallback = callback as (entries: IntersectionObserverEntry[]) => void;
      return {
        observe,
        disconnect,
        unobserve: vi.fn(),
        root: null,
        rootMargin: "",
        thresholds: [],
        takeRecords: vi.fn(() => []),
      };
    }) as unknown as typeof IntersectionObserver;

    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [{
        id: 1,
        user_id: 1,
        word_phrase: "hej",
        translation: "hello",
        example_phrase: null,
        extra_info: null,
        in_learn: false,
        priority_learn: 9,
        last_learned: null,
        learned_times: 0,
        created_at: "2023-10-27T10:00:00Z",
        updated_at: "2023-10-27T10:00:00Z",
      }],
      loading: false,
      loadingMore: false,
      error: null,
      refetch: vi.fn(),
      loadMore,
      hasMore: true,
      isEditModalOpen: false,
      editingItem: null,
      openEditModal: vi.fn(),
      closeEditModal: vi.fn(),
      updateVocabularyItem: vi.fn(),
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
    });

    renderWithAuthProvider(<VocabularyView />);

    expect(observe).toHaveBeenCalledWith(screen.getByTestId("vocabulary-load-more-sentinel"));

    await act(async () => {
      intersectionCallback?.([{ isIntersecting: true } as IntersectionObserverEntry]);
    });

    expect(loadMore).toHaveBeenCalledTimes(1);

    globalThis.IntersectionObserver = originalIntersectionObserver;
    expect(disconnect).not.toHaveBeenCalled();
  });

  it("renders error state", () => {
    const errorMessage = "Failed to fetch vocabulary";
    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [],
      loading: false,
      error: errorMessage,
      refetch: vi.fn(),
      isEditModalOpen: false,
      editingItem: null,
      openEditModal: vi.fn(),
      closeEditModal: vi.fn(),
      updateVocabularyItem: vi.fn(),
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem: vi.fn(),
    });

    renderWithAuthProvider(<VocabularyView />);

    expect(screen.getByText(errorMessage)).toBeInTheDocument();
  });

  it("keeps loaded rows visible and shows inline error for load-more failures", () => {
    const errorMessage = "Failed to fetch recent vocabulary: HTTP 500";
    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [
        {
          id: 1,
          user_id: 1,
          word_phrase: "hej",
          translation: "hello",
          example_phrase: null,
          extra_info: null,
          in_learn: false,
          priority_learn: 9,
          last_learned: null,
          learned_times: 0,
          created_at: "2023-10-27T10:00:00Z",
          updated_at: "2023-10-27T10:00:00Z",
        },
      ],
      loading: false,
      loadingMore: false,
      error: errorMessage,
      refetch: vi.fn(),
      loadMore: vi.fn(),
      hasMore: true,
      isEditModalOpen: false,
      editingItem: null,
      openEditModal: vi.fn(),
      closeEditModal: vi.fn(),
      updateVocabularyItem: vi.fn(),
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
    });

    renderWithAuthProvider(<VocabularyView />);

    expect(screen.getByText("hej")).toBeInTheDocument();
    expect(screen.getByText(errorMessage)).toBeInTheDocument();
  });

  it("renders empty state when no vocabulary is saved", () => {
    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [],
      loading: false,
      error: null,
      refetch: vi.fn(),
      isEditModalOpen: false,
      editingItem: null,
      openEditModal: vi.fn(),
      closeEditModal: vi.fn(),
      updateVocabularyItem: vi.fn(),
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem: vi.fn(),
    });

    renderWithAuthProvider(<VocabularyView />);

    expect(screen.getByRole("heading", { name: "Vocabulary" })).toBeInTheDocument();
    expect(screen.getByText("No vocabulary saved yet.")).toBeInTheDocument();
    expect(screen.getByText("Analyze some text and save vocabulary items to see them here.")).toBeInTheDocument();
  });

  it("renders vocabulary stats error without blocking the table view", async () => {
    const refetch = vi.fn().mockResolvedValue(undefined);
    mockUseVocabularyStats.mockReturnValue({
      stats: null,
      loading: false,
      error: "Failed to fetch vocabulary stats",
      refetch,
    });
    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [],
      loading: false,
      error: null,
      refetch: vi.fn(),
      isEditModalOpen: false,
      editingItem: null,
      openEditModal: vi.fn(),
      closeEditModal: vi.fn(),
      updateVocabularyItem: vi.fn(),
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem: vi.fn(),
    });

    renderWithAuthProvider(<VocabularyView />);

    // Vocabulary page itself is unblocked
    expect(screen.getByRole("heading", { name: "Vocabulary" })).toBeInTheDocument();

    // Open the modal — the error must appear inside it
    fireEvent.click(screen.getByRole("button", { name: "Open vocabulary statistics" }));
    await waitFor(() => expect(screen.getByTestId("stats-modal")).toBeInTheDocument());
    expect(screen.getByTestId("stats-modal-error")).toHaveTextContent(
      "Failed to fetch vocabulary stats"
    );
  });

  it("renders search input", () => {
    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [],
      loading: false,
      error: null,
      refetch: vi.fn(),
      isEditModalOpen: false,
      editingItem: null,
      openEditModal: vi.fn(),
      closeEditModal: vi.fn(),
      updateVocabularyItem: vi.fn(),
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem: vi.fn(),
    });

    renderWithAuthProvider(<VocabularyView />);

    const searchInput = screen.getByPlaceholderText("Search vocabulary...");
    expect(searchInput).toBeInTheDocument();
  });

  it("renders search button", () => {
    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [],
      loading: false,
      error: null,
      refetch: vi.fn(),
      isEditModalOpen: false,
      editingItem: null,
      openEditModal: vi.fn(),
      closeEditModal: vi.fn(),
      updateVocabularyItem: vi.fn(),
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem: vi.fn(),
    });

    renderWithAuthProvider(<VocabularyView />);

    const searchButton = screen.getByRole("button", { name: /search/i });
    expect(searchButton).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add word" }))
      .toHaveStyle({ backgroundColor: "#E8DDCC" });
  });

  it("calls useRecentVocabulary when search button is clicked", () => {
    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [],
      loading: false,
      error: null,
      refetch: vi.fn(),
      isEditModalOpen: false,
      editingItem: null,
      openEditModal: vi.fn(),
      closeEditModal: vi.fn(),
      updateVocabularyItem: vi.fn(),
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem: vi.fn(),
    });

    renderWithAuthProvider(<VocabularyView />);

    const searchInput = screen.getByPlaceholderText("Search vocabulary...");
    const searchButton = screen.getByRole("button", { name: /search/i });

    fireEvent.change(searchInput, { target: { value: 'test' } });
    fireEvent.click(searchButton);

    expect(mockUseRecentVocabulary).toHaveBeenCalledWith('test', false);
  });

  it("renders precise search checkbox and toggles hook parameter", () => {
    const mockHookReturn = {
      recentVocabulary: [],
      loading: false,
      error: null,
      refetch: vi.fn(),
      isEditModalOpen: false,
      editingItem: null,
      openEditModal: vi.fn(),
      closeEditModal: vi.fn(),
      updateVocabularyItem: vi.fn(),
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem: vi.fn(),
    };

    mockUseRecentVocabulary.mockReturnValue(mockHookReturn);

    renderWithAuthProvider(<VocabularyView />);

    const checkbox = screen.getByLabelText("Precise search");
    expect(checkbox).toBeInTheDocument();
    expect(checkbox).not.toBeChecked();

    fireEvent.click(checkbox);
    expect(mockUseRecentVocabulary).toHaveBeenLastCalledWith("", true);
    expect(checkbox).toBeChecked();

    fireEvent.click(checkbox);
    expect(mockUseRecentVocabulary).toHaveBeenLastCalledWith("", false);
    expect(checkbox).not.toBeChecked();
  });

  it("calls useRecentVocabulary with search term when >3 characters", async () => {
    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [],
      loading: false,
      error: null,
      refetch: vi.fn(),
      isEditModalOpen: false,
      editingItem: null,
      openEditModal: vi.fn(),
      closeEditModal: vi.fn(),
      updateVocabularyItem: vi.fn(),
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem: vi.fn(),
    });

    renderWithAuthProvider(<VocabularyView />);

    const searchInput = screen.getByPlaceholderText("Search vocabulary...");
    fireEvent.change(searchInput, { target: { value: 'hello' } });

    // Should call immediately when >3 chars
    await waitFor(() => {
      expect(mockUseRecentVocabulary).toHaveBeenCalledWith('hello', false);
    });
  });

  it("clears visible and active vocabulary search", async () => {
    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [],
      loading: false,
      error: null,
      refetch: vi.fn(),
      isEditModalOpen: false,
      editingItem: null,
      openEditModal: vi.fn(),
      closeEditModal: vi.fn(),
      updateVocabularyItem: vi.fn(),
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem: vi.fn(),
    });

    renderWithAuthProvider(<VocabularyView />);

    const searchInput = screen.getByPlaceholderText("Search vocabulary...");
    fireEvent.change(searchInput, { target: { value: 'hello' } });

    await waitFor(() => {
      expect(mockUseRecentVocabulary).toHaveBeenCalledWith('hello', false);
    });

    fireEvent.click(screen.getByRole("button", { name: /clear search/i }));

    await waitFor(() => {
      expect(searchInput).toHaveValue("");
      expect(mockUseRecentVocabulary).toHaveBeenLastCalledWith("", false);
    });
  });

  it("renders empty search state when search returns no results", async () => {
    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [],
      loading: false,
      error: null,
      refetch: vi.fn(),
      isEditModalOpen: false,
      editingItem: null,
      openEditModal: vi.fn(),
      closeEditModal: vi.fn(),
      updateVocabularyItem: vi.fn(),
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem: vi.fn(),
    });

    renderWithAuthProvider(<VocabularyView />);

    const searchInput = screen.getByPlaceholderText("Search vocabulary...");
    fireEvent.change(searchInput, { target: { value: 'nonexistent' } });

    // Should trigger search immediately since >3 chars
    await waitFor(() => {
      expect(screen.getByText("No vocabulary matches your search.")).toBeInTheDocument();
      expect(screen.getByText("Try a different search term.")).toBeInTheDocument();
    });
    expect(mockUseRecentVocabulary).toHaveBeenCalledWith('nonexistent', false);
  });

  it("renders vocabulary table with data", () => {
    const mockVocabulary = [
      {
        id: 1,
        user_id: 1,
        word_phrase: "hej",
        translation: "hello",
        example_phrase: "Hej, hur mår du?",
        extra_info: "en-word, noun, base form: hej",
        in_learn: true,
        priority_learn: 9,
        last_learned: null,
        learned_times: 5,
        created_at: "2023-10-27T10:00:00Z",
        updated_at: "2023-10-27T10:00:00Z",
        updated: "2023-10-27T10:00:00Z",
      },
      {
        id: 2,
        user_id: 1,
        word_phrase: "bra",
        translation: "good",
        example_phrase: null,
        extra_info: null,
        in_learn: false,
        priority_learn: 0,
        last_learned: null,
        learned_times: 0,
        created_at: "2023-10-28T10:05:00Z",
        updated_at: "2023-10-28T10:05:00Z",
        updated: "2023-10-28T10:05:00Z",
      },
    ];

    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: mockVocabulary,
      loading: false,
      error: null,
      refetch: vi.fn(),
      isEditModalOpen: false,
      editingItem: null,
      openEditModal: vi.fn(),
      closeEditModal: vi.fn(),
      updateVocabularyItem: vi.fn(),
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem: vi.fn(),
    });

    renderWithAuthProvider(<VocabularyView />);

    expect(screen.getByRole("heading", { name: "Vocabulary" })).toBeInTheDocument();

    // Check grouped ledger headers
    expect(screen.getByText("Word")).toBeInTheDocument();
    expect(screen.getByText("Usage & grammar")).toBeInTheDocument();
    expect(screen.getByText("Study status")).toBeInTheDocument();
    expect(screen.getByText("Learning progress")).toBeInTheDocument();
    expect(screen.getByText("Updated")).toBeInTheDocument();

    // Check vocabulary data
    expect(screen.getByText("hej")).toBeInTheDocument();
    expect(screen.getByText("hello")).toBeInTheDocument();
    expect(screen.getByText("Hej, hur mår du?")).toBeInTheDocument();
    expect(screen.getByText("en-word, noun, base form: hej")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Boost priority for hej" })).toBeEnabled();

    expect(screen.getByText("bra")).toBeInTheDocument();
    expect(screen.getByText("good")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Boost priority for bra" })).toBeDisabled();
    expect(screen.getAllByText("—")).toHaveLength(2); // null example_phrase and null extra_info should show dash
    expect(screen.queryByText("01")).not.toBeInTheDocument();
    expect(screen.queryByText("02")).not.toBeInTheDocument();

    // Check dates are formatted
    expect(screen.getByText("10/27/2023")).toBeInTheDocument();
    expect(screen.getByText("10/28/2023")).toBeInTheDocument();
  });

  it("handles null example_phrase correctly", () => {
    const mockVocabulary = [
      {
        id: 1,
        user_id: 1,
        word_phrase: "test",
        translation: "test translation",
        example_phrase: null,
        extra_info: null,
        in_learn: true,
        priority_learn: 9,
        last_learned: null,
        learned_times: 2,
        created_at: "2023-10-27T10:00:00Z",
        updated_at: "2023-10-27T10:00:00Z",
      },
    ];

    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: mockVocabulary,
      loading: false,
      error: null,
      refetch: vi.fn(),
      isEditModalOpen: false,
      editingItem: null,
      openEditModal: vi.fn(),
      closeEditModal: vi.fn(),
      updateVocabularyItem: vi.fn(),
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem: vi.fn(),
    });

    renderWithAuthProvider(<VocabularyView />);

    // Should display dash for null example_phrase and null extra_info
    expect(screen.getAllByText("—")).toHaveLength(2);
  });

  it("boosts vocabulary priority by one step and refetches stats", async () => {
    const refetchStats = vi.fn().mockResolvedValue(undefined);
    const openEditModal = vi.fn();
    const updateVocabularyItem = vi.fn().mockResolvedValue(undefined);

    mockUseVocabularyStats.mockReturnValue({
      stats: {
        words_in_learn_count: 3,
        words_skipped_count: 2,
        overall_words_count: 5,
        words_prioritized_count: 1,
      },
      loading: false,
      error: null,
      refetch: refetchStats,
    });

    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [
        {
          id: 7,
          user_id: 1,
          word_phrase: "snabb",
          translation: "fast",
          example_phrase: null,
          extra_info: null,
          in_learn: false,
          priority_learn: 9,
          last_learned: null,
          learned_times: 0,
          created_at: "2023-10-27T10:00:00Z",
          updated_at: "2023-10-27T10:00:00Z",
        },
      ],
      loading: false,
      error: null,
      refetch: vi.fn(),
      isEditModalOpen: false,
      editingItem: null,
      openEditModal,
      closeEditModal: vi.fn(),
      updateVocabularyItem,
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem: vi.fn(),
    });

    renderWithAuthProvider(<VocabularyView />);
    fireEvent.click(screen.getByRole("button", { name: "Boost priority for snabb" }));

    await waitFor(() => {
      expect(updateVocabularyItem).toHaveBeenCalledWith(7, { priority_learn: 8 });
      expect(refetchStats).toHaveBeenCalledTimes(1);
    });
    expect(openEditModal).not.toHaveBeenCalled();
  });

  it("keeps keyboard boost and edit actions isolated", async () => {
    const user = userEvent.setup();
    const openEditModal = vi.fn();
    const updateVocabularyItem = vi.fn().mockResolvedValue(undefined);

    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [
        {
          id: 7,
          user_id: 1,
          word_phrase: "snabb",
          translation: "fast",
          example_phrase: null,
          extra_info: null,
          in_learn: false,
          priority_learn: 9,
          last_learned: null,
          learned_times: 0,
          created_at: "2023-10-27T10:00:00Z",
          updated_at: "2023-10-27T10:00:00Z",
        },
      ],
      loading: false,
      loadingMore: false,
      error: null,
      refetch: vi.fn(),
      loadMore: vi.fn(),
      hasMore: false,
      isEditModalOpen: false,
      editingItem: null,
      openEditModal,
      closeEditModal: vi.fn(),
      updateVocabularyItem,
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem: vi.fn(),
    });

    renderWithAuthProvider(<VocabularyView />);

    const boostButton = screen.getByRole("button", {
      name: "Boost priority for snabb",
    });
    act(() => boostButton.focus());
    await user.keyboard("{Enter}");
    await waitFor(() => expect(updateVocabularyItem).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(boostButton).toBeEnabled());
    act(() => boostButton.focus());
    await user.keyboard(" ");
    await waitFor(() => expect(updateVocabularyItem).toHaveBeenCalledTimes(2));
    expect(openEditModal).not.toHaveBeenCalled();

    const editButton = screen.getByRole("button", { name: "Edit snabb" });
    act(() => editButton.focus());
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(openEditModal).toHaveBeenCalledTimes(2);
  });

  it("does not boost words that are already highest priority", () => {
    const updateVocabularyItem = vi.fn().mockResolvedValue(undefined);

    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [
        {
          id: 8,
          user_id: 1,
          word_phrase: "viktig",
          translation: "important",
          example_phrase: null,
          extra_info: null,
          in_learn: true,
          priority_learn: 0,
          last_learned: null,
          learned_times: 0,
          created_at: "2023-10-27T10:00:00Z",
          updated_at: "2023-10-27T10:00:00Z",
        },
      ],
      loading: false,
      error: null,
      refetch: vi.fn(),
      isEditModalOpen: false,
      editingItem: null,
      openEditModal: vi.fn(),
      closeEditModal: vi.fn(),
      updateVocabularyItem,
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem: vi.fn(),
    });

    renderWithAuthProvider(<VocabularyView />);

    expect(screen.getByRole("button", { name: "Boost priority for viktig" })).toBeDisabled();
    expect(updateVocabularyItem).not.toHaveBeenCalled();
  });

  it("prevents duplicate boost requests while an update is in flight", async () => {
    const refetchStats = vi.fn().mockResolvedValue(undefined);
    let resolveUpdate: (() => void) | null = null;
    const updateVocabularyItem = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveUpdate = resolve;
        })
    );

    mockUseVocabularyStats.mockReturnValue({
      stats: {
        words_in_learn_count: 3,
        words_skipped_count: 2,
        overall_words_count: 5,
        words_prioritized_count: 1,
      },
      loading: false,
      error: null,
      refetch: refetchStats,
    });

    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [
        {
          id: 9,
          user_id: 1,
          word_phrase: "klar",
          translation: "ready",
          example_phrase: null,
          extra_info: null,
          in_learn: false,
          priority_learn: 5,
          last_learned: null,
          learned_times: 0,
          created_at: "2023-10-27T10:00:00Z",
          updated_at: "2023-10-27T10:00:00Z",
        },
      ],
      loading: false,
      error: null,
      refetch: vi.fn(),
      isEditModalOpen: false,
      editingItem: null,
      openEditModal: vi.fn(),
      closeEditModal: vi.fn(),
      updateVocabularyItem,
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem: vi.fn(),
    });

    renderWithAuthProvider(<VocabularyView />);
    const boostButton = screen.getByRole("button", { name: "Boost priority for klar" });

    fireEvent.click(boostButton);
    await waitFor(() => {
      expect(boostButton).toBeDisabled();
    });

    fireEvent.click(boostButton);
    expect(updateVocabularyItem).toHaveBeenCalledTimes(1);

    resolveUpdate?.();
    await waitFor(() => {
      expect(boostButton).toBeEnabled();
      expect(refetchStats).toHaveBeenCalledTimes(1);
    });
  });

  it("opens edit exactly once when a ledger row background is clicked", () => {
    const openEditModal = vi.fn();

    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [
        {
          id: 7,
          user_id: 1,
          word_phrase: "snabb",
          translation: "fast",
          example_phrase: null,
          extra_info: null,
          in_learn: false,
          priority_learn: 9,
          last_learned: null,
          learned_times: 0,
          created_at: "2023-10-27T10:00:00Z",
          updated_at: "2023-10-27T10:00:00Z",
        },
      ],
      loading: false,
      error: null,
      refetch: vi.fn(),
      isEditModalOpen: false,
      editingItem: null,
      openEditModal,
      closeEditModal: vi.fn(),
      updateVocabularyItem: vi.fn().mockResolvedValue(undefined),
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem: vi.fn(),
    });

    renderWithAuthProvider(<VocabularyView />);

    const article = screen.getByText("snabb").closest("article");
    expect(article).not.toBeNull();
    fireEvent.click(article!);

    expect(openEditModal).toHaveBeenCalledTimes(1);
  });

  it("does not open edit when the disabled boost action area is clicked", () => {
    const openEditModal = vi.fn();
    const updateVocabularyItem = vi.fn().mockResolvedValue(undefined);

    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [
        {
          id: 8,
          user_id: 1,
          word_phrase: "viktig",
          translation: "important",
          example_phrase: null,
          extra_info: null,
          in_learn: true,
          priority_learn: 0,
          last_learned: null,
          learned_times: 0,
          created_at: "2023-10-27T10:00:00Z",
          updated_at: "2023-10-27T10:00:00Z",
        },
      ],
      loading: false,
      error: null,
      refetch: vi.fn(),
      isEditModalOpen: false,
      editingItem: null,
      openEditModal,
      closeEditModal: vi.fn(),
      updateVocabularyItem,
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem: vi.fn(),
    });

    renderWithAuthProvider(<VocabularyView />);

    // Highest-priority boost is disabled; clicking its action area must be inert.
    fireEvent.click(
      screen.getByRole("button", { name: "Boost priority for viktig" })
    );

    expect(updateVocabularyItem).not.toHaveBeenCalled();
    expect(openEditModal).not.toHaveBeenCalled();
  });

  it("does not boost or open edit while a boost update is in flight", async () => {
    const openEditModal = vi.fn();
    let resolveUpdate: (() => void) | null = null;
    const updateVocabularyItem = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveUpdate = resolve;
        })
    );

    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [
        {
          id: 9,
          user_id: 1,
          word_phrase: "klar",
          translation: "ready",
          example_phrase: null,
          extra_info: null,
          in_learn: false,
          priority_learn: 5,
          last_learned: null,
          learned_times: 0,
          created_at: "2023-10-27T10:00:00Z",
          updated_at: "2023-10-27T10:00:00Z",
        },
      ],
      loading: false,
      error: null,
      refetch: vi.fn(),
      isEditModalOpen: false,
      editingItem: null,
      openEditModal,
      closeEditModal: vi.fn(),
      updateVocabularyItem,
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem: vi.fn(),
    });

    renderWithAuthProvider(<VocabularyView />);
    const boostButton = screen.getByRole("button", { name: "Boost priority for klar" });

    fireEvent.click(boostButton);
    await waitFor(() => {
      expect(boostButton).toBeDisabled();
    });

    // While in flight the boost area is disabled; clicks must not boost again
    // or fall through to row editing.
    fireEvent.click(boostButton);

    expect(updateVocabularyItem).toHaveBeenCalledTimes(1);
    expect(openEditModal).not.toHaveBeenCalled();

    resolveUpdate?.();
    await waitFor(() => {
      expect(boostButton).toBeEnabled();
    });
    expect(openEditModal).not.toHaveBeenCalled();
  });

  it("shows an error message when boost update fails", async () => {
    const refetchStats = vi.fn().mockResolvedValue(undefined);
    const updateVocabularyItem = vi.fn().mockRejectedValue(new Error("Network timeout"));

    mockUseVocabularyStats.mockReturnValue({
      stats: {
        words_in_learn_count: 3,
        words_skipped_count: 2,
        overall_words_count: 5,
        words_prioritized_count: 1,
      },
      loading: false,
      error: null,
      refetch: refetchStats,
    });

    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [
        {
          id: 10,
          user_id: 1,
          word_phrase: "fel",
          translation: "wrong",
          example_phrase: null,
          extra_info: null,
          in_learn: false,
          priority_learn: 3,
          last_learned: null,
          learned_times: 0,
          created_at: "2023-10-27T10:00:00Z",
          updated_at: "2023-10-27T10:00:00Z",
        },
      ],
      loading: false,
      error: null,
      refetch: vi.fn(),
      isEditModalOpen: false,
      editingItem: null,
      openEditModal: vi.fn(),
      closeEditModal: vi.fn(),
      updateVocabularyItem,
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem: vi.fn(),
    });

    renderWithAuthProvider(<VocabularyView />);
    fireEvent.click(screen.getByRole("button", { name: "Boost priority for fel" }));

    await waitFor(() => {
      expect(screen.getByText("Failed to boost priority: Network timeout")).toBeInTheDocument();
    });
    expect(refetchStats).not.toHaveBeenCalled();
  });

  const setupStatsRefetchOnEdit = () => {
    const refetchStats = vi.fn().mockResolvedValue(undefined);
    const updateVocabularyItem = vi.fn().mockResolvedValue(undefined);
    const deleteVocabularyItem = vi.fn().mockResolvedValue(undefined);

    mockUseVocabularyStats.mockReturnValue({
      stats: {
        words_in_learn_count: 3,
        words_skipped_count: 2,
        overall_words_count: 5,
        words_prioritized_count: 1,
      },
      loading: false,
      error: null,
      refetch: refetchStats,
    });

    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [],
      loading: false,
      error: null,
      refetch: vi.fn(),
      isEditModalOpen: true,
      editingItem: {
        id: 1,
        user_id: 1,
        word_phrase: "hej",
        translation: "hello",
        example_phrase: null,
        extra_info: null,
        in_learn: false,
        priority_learn: 9,
        last_learned: null,
        learned_times: 0,
        created_at: "2023-10-27T10:00:00Z",
        updated_at: "2023-10-27T10:00:00Z",
      },
      openEditModal: vi.fn(),
      closeEditModal: vi.fn(),
      updateVocabularyItem,
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem,
      lookupVocabularyItem: vi.fn(),
    });

    return { deleteVocabularyItem, refetchStats, updateVocabularyItem };
  };

  it("refetches stats after saving an existing vocabulary item", async () => {
    const { refetchStats, updateVocabularyItem } = setupStatsRefetchOnEdit();

    renderWithAuthProvider(<VocabularyView />);
    fireEvent.click(screen.getByRole("button", { name: "Mock Save" }));

    await waitFor(() => {
      expect(updateVocabularyItem).toHaveBeenCalledWith(1, { word_phrase: "updated-word" });
      expect(refetchStats).toHaveBeenCalledTimes(1);
    });
  });

  it("refetches stats after deleting an existing vocabulary item", async () => {
    const { deleteVocabularyItem, refetchStats } = setupStatsRefetchOnEdit();

    renderWithAuthProvider(<VocabularyView />);
    fireEvent.click(screen.getByRole("button", { name: "Mock Delete" }));

    await waitFor(() => {
      expect(deleteVocabularyItem).toHaveBeenCalledWith(1);
      expect(refetchStats).toHaveBeenCalledTimes(1);
    });
  });

  it("passes lookup callbacks through to the modal and reopens edit mode for a found item", async () => {
    const openEditModal = vi.fn();
    const lookupVocabularyItem = vi.fn().mockResolvedValue({
      id: 11,
      word_phrase: "hej",
      translation: "hello",
    });

    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [],
      loading: false,
      error: null,
      refetch: vi.fn(),
      isEditModalOpen: true,
      editingItem: null,
      openEditModal,
      closeEditModal: vi.fn(),
      updateVocabularyItem: vi.fn(),
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem,
    });

    renderWithAuthProvider(<VocabularyView />);

    fireEvent.click(screen.getByRole("button", { name: "Mock Lookup" }));
    await waitFor(() => {
      expect(lookupVocabularyItem).toHaveBeenCalledWith(" hej ");
    });

    fireEvent.click(screen.getByRole("button", { name: "Mock Lookup Found" }));
    expect(openEditModal).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 11,
        word_phrase: "hej",
        translation: "hello",
      })
    );
  });
});
describe("VocabularyView — stats button", () => {
  beforeEach(() => {
    lastStatsModalOpen = false;
    mockUseRecentVocabulary.mockReturnValue({
      recentVocabulary: [],
      loading: false,
      loadingMore: false,
      error: null,
      refetch: vi.fn(),
      loadMore: vi.fn(),
      hasMore: false,
      isEditModalOpen: false,
      editingItem: null,
      openEditModal: vi.fn(),
      closeEditModal: vi.fn(),
      updateVocabularyItem: vi.fn(),
      createVocabularyItem: vi.fn(),
      deleteVocabularyItem: vi.fn(),
      lookupVocabularyItem: vi.fn(),
    });
    mockUseVocabularyStats.mockReturnValue({
      stats: {
        words_in_learn_count: 0,
        words_skipped_count: 0,
        overall_words_count: 0,
        words_prioritized_count: 0,
      },
      loading: false,
      error: null,
      refetch: vi.fn(),
    });
  });

  it("renders the stats icon button with accessible label", () => {
    renderWithAuthProvider(<VocabularyView />);
    expect(
      screen.getByRole("button", { name: "Open vocabulary statistics" })
    ).toBeInTheDocument();
  });

  it("opens the stats modal when the stats button is clicked", async () => {
    renderWithAuthProvider(<VocabularyView />);
    expect(screen.queryByTestId("stats-modal")).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Open vocabulary statistics" })
    );

    await waitFor(() => {
      expect(screen.getByTestId("stats-modal")).toBeInTheDocument();
    });
    expect(lastStatsModalOpen).toBe(true);
  });

  it("closes the stats modal when onClose is called", async () => {
    renderWithAuthProvider(<VocabularyView />);

    fireEvent.click(
      screen.getByRole("button", { name: "Open vocabulary statistics" })
    );
    await waitFor(() =>
      expect(screen.getByTestId("stats-modal")).toBeInTheDocument()
    );

    fireEvent.click(screen.getByRole("button", { name: "Close Stats" }));
    await waitFor(() =>
      expect(screen.queryByTestId("stats-modal")).not.toBeInTheDocument()
    );
  });

  it("calls refetchStats on every open and reopen of the modal", async () => {
    const refetch = vi.fn().mockResolvedValue(undefined);
    mockUseVocabularyStats.mockReturnValue({
      stats: { words_in_learn_count: 0, words_skipped_count: 0, overall_words_count: 0, words_prioritized_count: 0 },
      loading: false,
      error: null,
      refetch,
    });

    renderWithAuthProvider(<VocabularyView />);

    // First open
    fireEvent.click(screen.getByRole("button", { name: "Open vocabulary statistics" }));
    await waitFor(() => expect(screen.getByTestId("stats-modal")).toBeInTheDocument());
    expect(refetch).toHaveBeenCalledTimes(1);

    // Close, then reopen — refetch must fire again
    fireEvent.click(screen.getByRole("button", { name: "Close Stats" }));
    await waitFor(() => expect(screen.queryByTestId("stats-modal")).not.toBeInTheDocument());

    fireEvent.click(screen.getByRole("button", { name: "Open vocabulary statistics" }));
    await waitFor(() => expect(screen.getByTestId("stats-modal")).toBeInTheDocument());
    expect(refetch).toHaveBeenCalledTimes(2);
  });

  it("passes statsError into the modal so the error is visible when stats fetch fails", async () => {
    const refetch = vi.fn().mockResolvedValue(undefined);
    mockUseVocabularyStats.mockReturnValue({
      stats: null,
      loading: false,
      error: "Stats service unavailable",
      refetch,
    });

    renderWithAuthProvider(<VocabularyView />);

    fireEvent.click(screen.getByRole("button", { name: "Open vocabulary statistics" }));
    await waitFor(() => expect(screen.getByTestId("stats-modal")).toBeInTheDocument());

    expect(lastStatsModalError).toBe("Stats service unavailable");
    expect(screen.getByTestId("stats-modal-error")).toHaveTextContent(
      "Stats service unavailable"
    );
  });
});
