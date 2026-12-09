export class Languages {
    id: number;
    name: String;
    native_name: String;
    iso_code: String;
    direction: String;
    translated_names: TranslatedNames[]
}

class TranslatedNames {
    language_name: String;
    name: String;
}

export interface RootObjectLanguages {
    languages: Languages;
}