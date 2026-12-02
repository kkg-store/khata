export type LandingLocale = "en" | "ur";

export interface ApkPermission {
  name: string;
  reasonEn: string;
  reasonUr: string;
}

export interface ApkReleaseManifest {
  versionName: string;
  versionCode: number;
  releaseDate: string;
  isPlaceholder?: boolean;
  fileSizeBytes: number;
  fileSizeLabel: string;
  minAndroid: string;
  packageId: string;
  apkPath: string;
  sha256: string;
  changelog: {
    en: string[];
    ur: string[];
  };
  permissions: ApkPermission[];
}
