import { useQuery } from "@tanstack/react-query";
import { fetchSheet } from "@/lib/sheet";

export function useSheetData() {
  return useQuery({
    queryKey: ["sheet"],
    queryFn: fetchSheet,
    refetchInterval: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    staleTime: 60 * 1000,
  });
}
