export interface GetHomePreferenceListRequest {
  skip: number;
  take: number;
  search: string;
}

export interface UpdateHomePreferenceRequest {
  Id: string;
  MinPrice: number;
  MaxPrice: number;
  HomeTypeKeys: string[];
  BuyingTimeframeKey: string;
  WantToLiveInKeys: string[];
  BedroomCountKey: string;
  BathroomCountKey: string;
  MustToHaveKeys: string[];
  NewMustOptions: string[];
  NiceToHaveKeys: string[];
  NewNiceOptions: string[];
}
