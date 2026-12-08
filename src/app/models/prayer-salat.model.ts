// Models for Prayer Salat
export class PrayerSalat {
    datetime: DateTime[];
    location: LocationTime;
    settings: Settings;
}


class DateTime {
    times: Times;
    date: Dates;
}

class Times {
    Asr: String;
    Dhuhr: String;
    Fajr: String;
    Imsak: String;
    Isha: String;
    Maghrib: String;
    Midnight: String;
    Sunrise: String;
    Sunset: String;
}

class Dates{
    gregorian: String;
    hijri: String;
    timestamp: Number;
}

class LocationTime{
    country_code: String;
    elevation: Number;
    latitude: Number;
    local_offset: Number;
    longitude: Number;
    timezone: String;
}

class Settings {
   isha_angle: Number;
   juristic: String;
   school: String;
   timeformat: String;
}

export interface RootObjectPrayerSalatTime {
    results: PrayerSalat;
    code: Number;
    status: String;
}