export interface GetHomePreferenceListResponseModel
  extends GetHomePreferenceDetailResponseModel {}

export interface GetHomePreferenceDetailResponseModel {
  Id: string;
  MinPrice: number;
  MaxPrice: number;
  HomeTypes: string;
  WantToLiveIns: string;
  BuyingTimeframe: string;
  BedroomCount: string;
  BathroomCount: string;
  MustToHaves: string;
  NiceToHaves: string;
  Status: string;
  CreatedDate: string;
}

export interface GetHomePreferenceDataResponseModel {
  Id: string;
  MinPrice: number;
  MaxPrice: number;
  HomeTypes: string[];
  WantToLiveIns: string[];
  BuyingTimeframe: string;
  BedroomCount: string;
  BathroomCount: string;
  MustToHaves: string[];
  NiceToHaves: string[];
  OptionMustToHaves: string[];
  OptionNiceToHaves: string[];
}
