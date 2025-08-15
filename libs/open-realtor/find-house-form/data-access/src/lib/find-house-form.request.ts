export interface FindFormHouseRequest{
    MinPrice: number,
    MaxPrice: number,
    HomeTypeKeys: string[],
    WantToLiveInKeys: string[],
    BuyingTimeframeKey: string,
    BedroomCountKey: string,
    BathroomCountKey: string,
    MustToHaveKeys: string[],
    NewMustOptions:string[],
    NiceToHaveKeys: string[],
    NewNiceOptions:string[]
    Name: string,
    Email: string,
    PhoneNumber:string,
    ReferralSourceKey: string,
    ReferralSourceOther:string,
    IsProvidedRegister:boolean

}