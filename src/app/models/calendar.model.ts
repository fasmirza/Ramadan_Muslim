// Models for Hijra and Gregorian Calendar
export class CalendarData {
    gregorian: Gregorian;
    hijri: Hijri; 
}

class Gregorian {
    date: String;
    format: String;
    day: String;
    month: Month;
    year: String;
    weekday: Weekday;
}

class Weekday {
    en: String;
}

class Month {
    number: Number;
    en: String;
}

class Hijri {
    date: String;
    format: String;
    day: String;
    holidays: [];
    month: HijriMonth;
    designation: Designation;
    year: String;
}

class HijriMonth {
    number: Number;
    en: String;
    ar: String;
}

class Designation {
    abbreviated: String;
    expanded: String;
}

export interface RootObjectCalendar {
    data: CalendarData;
    code: Number;
    status: String;
}