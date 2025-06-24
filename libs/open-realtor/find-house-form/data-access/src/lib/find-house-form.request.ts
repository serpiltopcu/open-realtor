export interface FindFormHouseRequest{
    MinPrice: number,
    MaxPrice: number,
    HomeTypeKeys: string,
    WantToLiveInKeys: [],
    BuyingTimeframeKey: string,
    BedroomCountKey: string,
    BathroomCountKey: string,
    MustToHaveKeys: [],
    NewMustOptions:[],
    NiceToHaveKeys: [],
    NewNiceOptions:[]
    Name: string,
    Email: string,
    PhoneNumber:string,
    ReferralSourceKey: string,
    ReferralSourceOther:string,
    IsProvidedRegister:boolean

}