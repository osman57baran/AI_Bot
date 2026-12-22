import java.util.Properties

plugins { id("com.android.application") }

// Topluluk bölümleri için GitHub anahtarı (repoya girmez: community.properties gitignore'da)
val commProps = Properties().apply {
    val f = rootProject.file("community.properties")
    if (f.exists()) f.inputStream().use { load(it) }
}

val keyProps = Properties().apply {
    val f = rootProject.file("key.properties")
    if (f.exists()) f.inputStream().use { load(it) }
}

android {
    namespace = "com.kivi.yildiz"
    compileSdk = 35
    defaultConfig {
        applicationId = "com.kivi.yildiz"
        minSdk = 24
        targetSdk = 35
        versionCode = 11
        versionName = "1.9"
        buildConfigField("String", "COMM_TOKEN", "\"" + (commProps.getProperty("token") ?: "") + "\"")
        buildConfigField("String", "COMM_REPO", "\"" + (commProps.getProperty("repo") ?: "osman57baran/kivi-bolumler") + "\"")
    }
    buildFeatures { buildConfig = true }
    signingConfigs {
        if (keyProps.getProperty("storeFile") != null) {
            create("release") {
                storeFile = rootProject.file(keyProps.getProperty("storeFile"))
                storePassword = keyProps.getProperty("storePassword")
                keyAlias = keyProps.getProperty("keyAlias")
                keyPassword = keyProps.getProperty("keyPassword")
            }
        }
    }
    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.findByName("release") ?: signingConfigs.getByName("debug")
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
