export interface FindFormHouseRequest{
    PriceMin: number,
    PriceMax: number,
    HomeTypes: string,
    WantToLiveIn: string,
    BuyingTimelineKey: string,
    BedroomCount: string,
    BathroomCount: string,
    MustToHaves: [],
    NewMustOptions:[],
    NiceToHaves: [],
    NewNiceOptions:[]
    Name: string,
    Email: string,
    PhoneNumber:string,
    ReferralSourceKey: string,
    ReferralSourceOther:string,
    ProvidedRegister:boolean

}