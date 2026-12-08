"use client";
import { useQuery } from "@tanstack/react-query";
import { assetApi } from "../services/asset-api";

export function useAssetCategories() {return useQuery({
    queryKey: ["assets", "categories"],
    queryFn: () => assetApi.getAssetCategories(),
  });
}

export function useAssetLocations() {return useQuery({
    queryKey: ["assets", "locations"],
    queryFn: () => assetApi.getLocations(),
  });
}
