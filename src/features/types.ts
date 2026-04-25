export type DbToApp<T> = T extends Date
  ? string
  : T extends Array<infer Item>
    ? Array<DbToApp<Item>>
    : T extends object
      ? {
          [Key in keyof T]: DbToApp<T[Key]>
        }
      : T
