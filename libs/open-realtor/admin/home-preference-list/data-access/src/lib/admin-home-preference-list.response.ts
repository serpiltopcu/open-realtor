export interface GetAdminHomePreferenceListResponseModel
  extends GetAdminHomePreferenceDetailResponseModel {}

export interface GetAdminHomePreferenceDetailResponseModel {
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