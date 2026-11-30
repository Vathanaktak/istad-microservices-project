# មគ្គុទ្ទេសក៍ស្តីពី Sonatype Nexus៖ ការ Publish Artifact, ការប្រើប្រាស់ Proxy Repository និងការបង្កើត Gradle BOM

ឯកសារនេះរៀបរាប់លម្អិតជាភាសាខ្មែរអំពីដំណើរការដំឡើង កំណត់រចនាសម្ព័ន្ធ និងការអនុវត្តជាក់ស្តែងជាមួយ **Sonatype Nexus Repository Manager** នៅក្នុងគម្រោង **ISTAD Microservices**។

---

## តារាងមាតិកា (Table of Contents)
1. [សេចក្តីផ្តើមអំពី Nexus និងស្ថានភាព Deployment](#១-សេចក្តីផ្តើមអំពី-nexus-និងស្ថានភាព-deployment)
2. [ភារកិច្ចទី ១៖ ការ Publish Java Artifact ទៅកាន់ Nexus Hosted Repository](#២-ភារកិច្ចទី-១-ការ-publish-java-artifact-ទៅកាន់-nexus-hosted-repository)
3. [ភារកិច្ចទី ២៖ ការប្រើប្រាស់ Nexus ជា Proxy Repository (Caching Dependencies)](#៣-ភារកិច្ចទី-២-ការប្រើប្រាស់-nexus-ជា-proxy-repository-caching-dependencies)
4. [ភារកិច្ចទី ៣៖ ការបង្កើត Publish និងប្រើប្រាស់ Gradle BOM (Java Platform Plugin)](#៤-ភារកិច្ចទី-៣-ការបង្កើត-publish-និងប្រើប្រាស់-gradle-bom-java-platform-plugin)
5. [សេចក្តីសង្ខេប និងការអនុវត្តល្អៗ (Best Practices)](#៥-សេចក្តីសង្ខេប-និងការអនុវត្តល្អៗ-best-practices)

---

## ១. សេចក្តីផ្តើមអំពី Nexus និងស្ថានភាព Deployment

**Sonatype Nexus Repository Manager** គឺជាប្រព័ន្ធគ្រប់គ្រង Artifact/Package កម្រិតសហគ្រាស (Enterprise Artifact Management System) ដែលជួយសម្របសម្រួលការផ្ទុក ចែករំលែក និង Cache បណ្តា Library (JARs, POMs, Docker Images, etc.) សម្រាប់ក្រុមការងារអភិវឌ្ឍន៍សូហ្វវែរ។

### ព័ត៌មាន Deployment ក្នុងគម្រោង៖
* **ទីតាំង File:** [deployment/nexus/docker-compose.yaml](file:///D:/ISTAD/microservices/istad-ite-project/deployment/nexus/docker-compose.yaml)
* **Image:** `sonatype/nexus3:latest` (Version: `3.98.1-01 COMMUNITY`)
* **Port នៅលើ Host:** `28081` (ភ្ជាប់ទៅកាន់ Port ខាងក្នុង Container: `8081`)
* **URL សម្រាប់បើក Web UI:** `http://localhost:28081`
* **Volume រក្សាទុកទិន្នន័យ:** `nexus-data` (Persistent Storage)
* **គណនី Admin:**
  * Username: `admin`
  * Password: `vathanak`

### ប្រភេទ Repositories សំខាន់ៗក្នុង Nexus៖
1. **Hosted Repository:** សម្រាប់ផ្ទុក Artifact ផ្ទៃក្នុងដែលបង្កើតឡើងដោយក្រុមយើងផ្ទាល់ (ឧទាហរណ៍៖ `maven-releases` និង `maven-snapshots`)។
2. **Proxy Repository:** សម្រាប់ឆ្លុះ (Proxy) និងរក្សាទុកច្បាប់ចម្លង (Cache) ពី Repository ខាងក្រៅដូចជា Maven Central (`maven-central`)។
3. **Group Repository:** ជាបណ្តុំដែលច្របាច់បញ្ចូលគ្នានូវ Hosted និង Proxy Repositories ឱ្យស្ថិតក្រោម URL តែមួយ (`maven-public`) ដើម្បីងាយស្រួលដល់គម្រោងផ្សេងៗក្នុងការទាញយក។

---

## ២. ភារកិច្ចទី ១៖ ការ Publish Java Artifact ទៅកាន់ Nexus Hosted Repository

### ២.១ គោលបំណង
ធ្វើការ compile និង publish បណ្ណាល័យកូដ (Java Library) ឈ្មោះ `istad-common` ចេញពី Gradle ទៅកាន់ Nexus Hosted Repository ដើម្បីឱ្យ Service ផ្សេងទៀតអាចទាញយកទៅប្រើប្រាស់បាន។

* **Group ID:** `kh.edu.istad`
* **Artifact ID:** `istad-common`
* **Version:** `1.0.0`

### ២.២ ការកំណត់រចនាសម្ព័ន្ធ Gradle `maven-publish` Plugin
នៅក្នុង File [istad-common/build.gradle](file:///D:/ISTAD/microservices/istad-ite-project/istad-common/build.gradle)៖

```groovy
plugins {
    id 'java'
    id 'maven-publish' // អនុវត្ត Plugin សម្រាប់ Publish
}

group = 'kh.edu.istad'
version = '1.0.0'

repositories {
    mavenCentral()
}

publishing {
    publications {
        mavenJava(MavenPublication) {
            groupId = 'kh.edu.istad'
            artifactId = 'istad-common'
            version = '1.0.0'
            from components.java // យក Output JAR ដែលបាន compile ចេញពី Java plugin
        }
    }
    repositories {
        maven {
            name = 'nexus'
            def releasesRepoUrl = uri("http://localhost:28081/repository/maven-releases/")
            def snapshotsRepoUrl = uri("http://localhost:28081/repository/maven-snapshots/")
            
            // ប្តូរ URL ដោយស្វ័យប្រវត្តិតាមរយៈ Version (បើមាន -SNAPSHOT នឹងទៅកាន់ snapshots repo)
            url = version.endsWith('SNAPSHOT') ? snapshotsRepoUrl : releasesRepoUrl
            allowInsecureProtocol = true // អនុញ្ញាត HTTP សម្រាប់ Local Environment

            // ទាញយក Credential ពី Environment Variables (ឬ Gradle Properties)
            credentials {
                username = System.getenv("NEXUS_USERNAME") ?: providers.gradleProperty("nexus.username").getOrNull() ?: "admin"
                password = System.getenv("NEXUS_PASSWORD") ?: providers.gradleProperty("nexus.password").getOrNull() ?: "vathanak"
            }
        }
    }
}
```

### ២.៣ ការកំណត់ Environment Variables សម្រាប់ Credential
ដើម្បីកុំឱ្យ lộលេខសម្ងាត់នៅក្នុង Source Code ឬ Git Repository យើងកំណត់តាមរយៈ Environment Variables៖

* **នៅលើ Windows (PowerShell):**
  ```powershell
  $env:NEXUS_USERNAME = "admin"
  $env:NEXUS_PASSWORD = "vathanak"
  ```
* **នៅលើ Linux / macOS / CI/CD (Bash):**
  ```bash
  export NEXUS_USERNAME="admin"
  export NEXUS_PASSWORD="vathanak"
  ```

### ២.៤ ដំណើរការ Publish
ដំណើរការ Command ខាងក្រោមដើម្បី Build និង Push Artifact ទៅកាន់ Nexus៖

```powershell
.\gradlew.bat :istad-common:publish
```

**លទ្ធផលនៃការដំណើរការ (Build Output):**
```
> Task :istad-common:compileJava
> Task :istad-common:jar
> Task :istad-common:generatePomFileForMavenJavaPublication
> Task :istad-common:generateMetadataFileForMavenJavaPublication
> Task :istad-common:publishMavenJavaPublicationToNexusRepository
> Task :istad-common:publish

BUILD SUCCESSFUL
```

### ២.៥ ការផ្ទៀងផ្ទាត់ (Verify) នៅក្នុង Nexus Browse UI និង REST API
1. **ផ្ទៀងផ្ទាត់លើ Nexus Web UI:**
   * ចូលទៅកាន់ [http://localhost:28081](http://localhost:28081)
   * ចុចលើម៉ឺនុយ **Browse** $\rightarrow$ **Browse** $\rightarrow$ ជ្រើសរើស **`maven-releases`**
   * បើកមើលតាមលំដាប់ Folder: `kh/` $\rightarrow$ `edu/` $\rightarrow$ `istad/` $\rightarrow$ `istad-common/` $\rightarrow$ `1.0.0/`
   * អ្នកនឹងឃើញ Files ដូចជា៖
     * `istad-common-1.0.0.jar`
     * `istad-common-1.0.0.pom`
     * `istad-common-1.0.0.module`
     * Checksum Files (`.sha1`, `.md5`, `.sha256`, `.sha512`)

2. **ផ្ទៀងផ្ទាត់តាមរយៈ Nexus REST API:**
   ```powershell
   curl.exe -s -u "admin:vathanak" http://localhost:28081/service/rest/v1/components?repository=maven-releases
   ```

### ២.៦ របៀបដែលគម្រោង Gradle ផ្សេងទៀតទាញយក Artifact នេះ
គម្រោង Service ឬ Microservice ផ្សេងទៀត អាចកំណត់ទាញយកបណ្ណាល័យនេះដោយបន្ថែមនៅក្នុង `build.gradle` របស់ពួកគេដូចខាងក្រោម៖

```groovy
repositories {
    maven {
        url = uri("http://localhost:28081/repository/maven-releases/")
        allowInsecureProtocol = true
    }
    mavenCentral()
}

dependencies {
    implementation 'kh.edu.istad:istad-common:1.0.0'
}
```

---

## ៣. ភារកិច្ចទី ២៖ ការប្រើប្រាស់ Nexus ជា Proxy Repository (Caching Dependencies)

### ៣.១ គោលបំណង និងអត្ថប្រយោជន៍
* **សន្សំសំចៃ Bandwidth:** រាល់ពេល developer ម្នាក់ ឬ CI/CD ទាញយក dependency ពីខាងក្រៅ វានឹងត្រូវទាញយកតែម្តងគត់ រួចរក្សាទុកក្នុង Local Disk របស់ Nexus។
* **បង្កើនល្បឿន Build:** ការទាញយក dependencies ពី Local Network (Nexus) លឿនជាងការទាញពីអ៊ីនធឺណិតខាងក្រៅរាប់សិបដង។
* **ធានានិរន្តរភាព (Offline Resilience):** ទោះបីជាបណ្តាញអ៊ីនធឺណិតមានបញ្ហា ឬ Maven Central រអាក់រអួល ក៏គម្រោងនៅតែអាច build បានជោគជ័យ។

### ៣.២ ការរៀបចំ Repositories ក្នុង Nexus
1. **Proxy Repository (`maven-central`):**
   * ប្រភេទ៖ `proxy`
   * Remote URL: `https://repo.maven.apache.org/maven2/`
2. **Group Repository (`maven-public`):**
   * ប្រភេទ៖ `group`
   * Members នៅក្នុង Group រួមមាន៖
     1. `maven-releases` (Hosted)
     2. `maven-central` (Proxy)
     3. `maven-snapshots` (Hosted)
   * URL សរុប៖ `http://localhost:28081/repository/maven-public/`
3. **Anonymous Access:** ត្រូវបានបើកដំណើរការ (Enabled) ដើម្បីឱ្យ Gradle អាចទាញយក dependencies ដោយពុំចាំបាច់ត្រូវការ Login។

### ៣.៣ របៀបដែល Nexus ធ្វើ Caching Dependencies
```
[ Gradle Build ]
       │
       ▼ (1) ស្នើសុំ dependency: commons-lang3:3.14.0.jar
[ Nexus (maven-public / maven-central) ]
       │
       ├──► តើមានក្នុង Cache (Blobstore) ឬនៅ?
       │         │
       │         ├── [បាទ/ចាស (Cache Hit)] ──► បញ្ជូន file jar ត្រឡប់ទៅ Gradle ភ្លាមៗ
       │         │
       │         └── [អត់ទាន់មាន (Cache Miss)]
       │                   │
       │                   ▼ (2) ទាញយកពី Maven Central (repo.maven.apache.org)
       │                   │
       │                   ▼ (3) រក្សាទុកក្នុង Local Blobstore (Disk)
       │                   │
       │                   ▼ (4) បញ្ជូន file jar ទៅឱ្យ Gradle Build
```

### ៣.៤ ការកំណត់ Gradle ឱ្យទាញយកតាមរយៈ Nexus Proxy
នៅក្នុង `settings.gradle` (ក្រោម `dependencyResolutionManagement`) ឬក្នុង `build.gradle`៖

```groovy
repositories {
    maven {
        name = "NexusPublic"
        url = uri("http://localhost:28081/repository/maven-public/")
        allowInsecureProtocol = true
    }
}
```

### ៣.៥ ការតេស្ត និងការផ្ទៀងផ្ទាត់ Cache ជាក់ស្តែង
យើងបានធ្វើការតេស្តទាញយក `org.apache.commons:commons-lang3:3.14.0` តាមរយៈ Nexus Group Repository៖

```powershell
curl.exe -s http://localhost:28081/repository/maven-public/org/apache/commons/commons-lang3/3.14.0/commons-lang3-3.14.0.jar -o test.jar
```

ផ្ទៀងផ្ទាត់ក្នុង Asset Cache របស់ `maven-central` តាមរយៈ REST API៖
```powershell
curl.exe -s -u "admin:vathanak" http://localhost:28081/service/rest/v1/assets?repository=maven-central
```
**លទ្ធផលបង្ហាញថា file ត្រូវបានរក្សាទុកក្នុង cache រួចរាល់៖**
* Path: `/org/apache/commons/commons-lang3/3.14.0/commons-lang3-3.14.0.jar`
* File Size: `657,952 bytes`
* Repository: `maven-central`
* Status: `200 OK`

---

## ៤. ភារកិច្ចទី ៣៖ ការបង្កើត, Publish និងប្រើប្រាស់ Gradle BOM (Java Platform Plugin)

### ៤.១ អ្វីជា BOM (Bill of Materials)?
**BOM** គឺជាឯកសារ XML (POM) ពិសេសមួយដែលមិនមានផ្ទុកកូដ ឬ JAR file ឡើយ ប៉ុន្តែវាដើរតួជា **អ្នកគ្រប់គ្រង Version នៃ Dependencies ទាំងអស់នៅកន្លែងតែមួយ (Centralized Dependency Management)**។ 
* អត្ថប្រយោជន៍ចម្បង៖ Microservices ទាំងអស់ក្នុងស្ថាប័នគ្រាន់តែ import BOM នោះ ពួកវានឹងប្រើប្រាស់ version នៃបណ្ណាល័យនានាដូចគ្នាទាំងអស់ ជៀសវាងបញ្ហា Version Conflict ឬ Jar Hell។

### ៤.២ ការបង្កើត Module `istad-platform-bom`
យើងបានបង្កើត Subproject ថ្មីមួយឈ្មោះថា [istad-common/istad-platform-bom/build.gradle](file:///D:/ISTAD/microservices/istad-ite-project/istad-common/istad-platform-bom/build.gradle) និងបានចុះឈ្មោះក្នុង [istad-common/settings.gradle](file:///D:/ISTAD/microservices/istad-ite-project/istad-common/settings.gradle)៖

```groovy
plugins {
    id 'java-platform' // ប្រើ Plugin នេះដើម្បីបង្កើត BOM
    id 'maven-publish'
}

group = 'kh.edu.istad'
version = '1.0.0'

javaPlatform {
    allowDependencies() // អនុញ្ញាតឱ្យ import BOM ផ្សេងទៀតបានបើត្រូវការ
}

dependencies {
    constraints {
        // កំណត់ Version កណ្តាលសម្រាប់ ISTAD Common Modules
        api 'kh.edu.istad:istad-common:1.0.0'
        api 'kh.edu.istad:istad-common-domain:1.0.0'
        api 'kh.edu.istad:istad-common-restapi:1.0.0'
        api 'kh.edu.istad:istad-common-swagger:1.0.0'
        api 'kh.edu.istad:istad-common-webflux:1.0.0'

        // កំណត់ Version កណ្តាលសម្រាប់ Third-party Libraries
        api 'org.apache.commons:commons-lang3:3.14.0'
        api 'com.google.guava:guava:33.2.1-jre'
        api 'org.projectlombok:lombok:1.18.34'
    }
}

publishing {
    publications {
        platform(MavenPublication) {
            groupId = 'kh.edu.istad'
            artifactId = 'istad-platform-bom'
            version = '1.0.0'
            from components.javaPlatform // បង្កើត POM សម្រាប់ Platform/BOM
        }
    }
    repositories {
        maven {
            name = 'nexus'
            def releasesRepoUrl = uri("http://localhost:28081/repository/maven-releases/")
            def snapshotsRepoUrl = uri("http://localhost:28081/repository/maven-snapshots/")
            url = version.endsWith('SNAPSHOT') ? snapshotsRepoUrl : releasesRepoUrl
            allowInsecureProtocol = true
            credentials {
                username = System.getenv("NEXUS_USERNAME") ?: "admin"
                password = System.getenv("NEXUS_PASSWORD") ?: "vathanak"
            }
        }
    }
}
```

### ៤.៣ ការ Publish BOM ទៅកាន់ Nexus
ដំណើរការ Command៖
```powershell
.\gradlew.bat :istad-common:istad-platform-bom:publish
```
**លទ្ធផល៖**
```
> Task :istad-common:istad-platform-bom:generatePomFileForPlatformPublication
> Task :istad-common:istad-platform-bom:publishPlatformPublicationToNexusRepository
> Task :istad-common:istad-platform-bom:publish

BUILD SUCCESSFUL
```

### ៤.៤ ការផ្ទៀងផ្ទាត់ឯកសារ POM របស់ BOM ក្នុង Nexus
យើងបានទាញយក File POM ផ្ទាល់ពី Nexus (`http://localhost:28081/repository/maven-releases/kh/edu/istad/istad-platform-bom/1.0.0/istad-platform-bom-1.0.0.pom`)៖

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0" ...>
  <modelVersion>4.0.0</modelVersion>
  <groupId>kh.edu.istad</groupId>
  <artifactId>istad-platform-bom</artifactId>
  <version>1.0.0</version>
  <packaging>pom</packaging>
  <dependencyManagement>
    <dependencies>
      <dependency>
        <groupId>kh.edu.istad</groupId>
        <artifactId>istad-common</artifactId>
        <version>1.0.0</version>
      </dependency>
      <dependency>
        <groupId>kh.edu.istad</groupId>
        <artifactId>istad-common-domain</artifactId>
        <version>1.0.0</version>
      </dependency>
      <dependency>
        <groupId>org.apache.commons</groupId>
        <artifactId>commons-lang3</artifactId>
        <version>3.14.0</version>
      </dependency>
      <dependency>
        <groupId>com.google.guava</groupId>
        <artifactId>guava</artifactId>
        <version>33.2.1-jre</version>
      </dependency>
    </dependencies>
  </dependencyManagement>
</project>
```
* `<packaging>pom</packaging>` បញ្ជាក់ថាវាជា BOM។
* គ្រប់ constraints ទាំងអស់នៅក្នុង Gradle ត្រូវបានបម្លែងទៅជាប្លុក `<dependencyManagement>` ដោយស្វ័យប្រវត្តិ។

### ៤.៥ ការប្រើប្រាស់ BOM នៅក្នុង Service / Consumer ផ្សេងទៀត
នៅក្នុង `build.gradle` របស់ Microservice ឬ Client Module ណាមួយ (ឧទាហរណ៍៖ [istad-common-restapi/build.gradle](file:///D:/ISTAD/microservices/istad-ite-project/istad-common/istad-common-restapi/build.gradle))៖

```groovy
repositories {
    maven {
        name = "NexusPublic"
        url = uri("http://localhost:28081/repository/maven-public/")
        allowInsecureProtocol = true
    }
}

dependencies {
    // ១. Import BOM ដោយប្រើ method platform()
    implementation platform('kh.edu.istad:istad-platform-bom:1.0.0')

    // ២. ប្រកាស Dependencies ដោយពុំបាច់ដាក់ Version ឡើយ!
    implementation 'kh.edu.istad:istad-common'
    implementation 'org.apache.commons:commons-lang3'
}
```

### ៤.៦ ការបង្ហាញ Dependency Tree (ភស្តុតាងជាក់ស្តែង)
ពេលដំណើរការ Command៖
```powershell
.\gradlew.bat :istad-common:istad-common-restapi:dependencies --configuration compileClasspath
```

**លទ្ធផលបង្ហាញច្បាស់ថា Version ត្រូវបានផ្តល់ដោយ BOM ដោយស្វ័យប្រវត្តិ៖**
```text
compileClasspath - Compile classpath for source set 'main'.
+--- kh.edu.istad:istad-platform-bom:1.0.0
|    +--- kh.edu.istad:istad-common:1.0.0 (c)
|    \--- org.apache.commons:commons-lang3:3.14.0 (c)
+--- kh.edu.istad:istad-common -> 1.0.0
\--- org.apache.commons:commons-lang3 -> 3.14.0

(c) - បញ្ជាក់ថា Version នេះត្រូវបានគ្រប់គ្រង និងកំណត់ដោយ Dependency Constraint (BOM)
```

---

## ៥. សេចក្តីសង្ខេប និងការអនុវត្តល្អៗ (Best Practices)

| ចំណុចសំខាន់ | អនុវត្តល្អបំផុត (Best Practice) |
| :--- | :--- |
| **Credential Security** | ហាម Hardcode Username/Password ក្នុង code។ ត្រូវប្រើ Environment Variables (`NEXUS_USERNAME`, `NEXUS_PASSWORD`) ឬ `~/.gradle/gradle.properties` ផ្ទាល់ខ្លួន។ |
| **Releases vs Snapshots** | ប្រើ `-SNAPSHOT` សម្រាប់កូដកំពុងអភិវឌ្ឍន៍ដើម្បីអាច override បាន។ ពេលចេញ Release ផ្លូវការ ត្រូវដក `-SNAPSHOT` ចេញ ហើយប្រើ Version ច្បាស់លាស់ (Semantic Versioning ដូចជា `1.0.0`)។ |
| **Proxy Repository** | គ្រប់ microservices គួរតែចង្អុល repository ទៅកាន់ `maven-public` របស់ Nexus ជាជាងចង្អុលទៅ Maven Central ដោយផ្ទាល់ ដើម្បីកាត់បន្ថយការពឹងផ្អែកលើអ៊ីនធឺណិត និងបង្កើនល្បឿន build។ |
| **BOM Management** | រាល់ពេល update version របស់ library ណាមួយ គឺគ្រាន់តែ update ក្នុង `istad-platform-bom` តែមួយកន្លែង ហើយ publish version ថ្មី (ឧ. `1.0.1`)។ គ្រប់ services ទាំងអស់គ្រាន់តែ update version របស់ BOM ជាការស្រេច។ |
