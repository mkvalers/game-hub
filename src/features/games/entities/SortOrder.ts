export interface SortOrder {
  value: string;
  label: string;
}

export const SORT_ORDERS: SortOrder[] = [
  { value: "", label: "Relevance" },
  { value: "-added", label: "Date Added" },
  { value: "name", label: "Name" },
  { value: "-released", label: "Released Date" },
  { value: "-metacritic", label: "Critic Score" },
  { value: "-rating", label: "User Rating" },
];
