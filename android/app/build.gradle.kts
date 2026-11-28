plugins {
    id("com.android.application")
}

val releaseKeystore: String? = providers.environmentVariable("ANDROID_KEYSTORE_PATH").orNull

android {
    namespace = "com.generative.mandala"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.generative.mandala"
        minSdk = 24
        targetSdk = 34
        versionCode = (providers.environmentVariable("VERSION_CODE").orNull ?: "1").toInt()
        versionName = providers.environmentVariable("VERSION_NAME").orNull ?: "1.0.0"
    }

    signingConfigs {
        if (releaseKeystore != null) {
            create("release") {
                storeFile = file(releaseKeystore)
                storePassword = providers.environmentVariable("KEYSTORE_PASSWORD").orNull
                keyAlias = providers.environmentVariable("KEY_ALIAS").orNull
                keyPassword = providers.environmentVariable("KEY_PASSWORD").orNull
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            if (releaseKeystore != null) {
                signingConfig = signingConfigs.getByName("release")
            }
        }
    }

    // Dependency metadata is only useful to Google Play (SDK Index / vulnerability
    // checks), which reads it from the AAB. Omit it from APKs: this skips AGP's
    // sdkReleaseDependencyData task (bundled Tink logs protobuf gencode warnings).
    dependenciesInfo {
        includeInApk = false
        includeInBundle = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

kotlin {
    compilerOptions {
        jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17)
    }
}

abstract class SyncWebAssetsTask : DefaultTask() {
    @get:InputDirectory
    @get:PathSensitive(PathSensitivity.RELATIVE)
    abstract val sourceDir: DirectoryProperty

    @get:OutputDirectory
    abstract val outputDir: DirectoryProperty

    @get:Inject
    abstract val fs: FileSystemOperations

    @TaskAction
    fun sync() {
        fs.sync {
            from(sourceDir) { exclude("**/.gitkeep") }
            into(outputDir)
        }
    }
}

// Web assets are synced from the repo's top-level src/ (single source of truth).
androidComponents {
    onVariants { variant ->
        val taskName = "sync${variant.name.replaceFirstChar { it.uppercase() }}WebAssets"
        val syncTask = tasks.register<SyncWebAssetsTask>(taskName) {
            sourceDir.set(rootProject.layout.projectDirectory.dir("../src"))
        }
        variant.sources.assets?.addGeneratedSourceDirectory(syncTask, SyncWebAssetsTask::outputDir)
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.webkit:webkit:1.11.0")
}
