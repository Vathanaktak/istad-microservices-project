# 🎬 សេណារីយ៉ូថតវីដេអូ Demo៖ Sonatype Nexus, Proxy Caching និង Gradle BOM (ភាសាខ្មែរ)

> **គម្រោង:** ISTAD Microservices Architecture (`istad-ite-project`)  
> **ប្រធានបទ:** ការគ្រប់គ្រង Artifact ជាមួយ Sonatype Nexus, Proxy Caching និង Gradle Java Platform BOM  
> **រយៈពេលប៉ាន់ស្មាន:** ៦ ទៅ ៨ នាទី  
> **គោលដៅ:** សម្រាប់ថតវីដេអូធ្វើបទបង្ហាញ និងការពារជាមួយលោកគ្រូអ្នកគ្រូ (Deadline: 11:59AM, 20 Nov 2026)  

---

## 🖥️ ការរៀបចំអេក្រង់មុនពេលចុច Record (Screen Setup)

1. **ផ្ទាំង Browser (Google Chrome / Brave):**
   * Tab 1: [http://localhost:28081](http://localhost:28081) — Login ជា `admin` រួចចូលទៅកាន់ទំព័រ **Browse** $\rightarrow$ **Browse**។
   * Tab 2: [http://localhost:9091/swagger-ui.html](http://localhost:9091/swagger-ui.html) (ស្រេចចិត្ត សម្រាប់បង្ហាញ Swagger UI)។
2. **ផ្ទាំង Terminal (PowerShell / Windows Terminal):**
   * បើកនៅទីតាំង Folder: `D:\ISTAD\microservices\istad-ite-project`។
   * វាយ `cls` ដើម្បីឱ្យផ្ទាំង terminal ស្អាតងាយមើល។
3. **ផ្ទាំង IDE (IntelliJ IDEA):**
   * បើក Project Tree ត្រៀមបង្ហាញ files ទាំងនេះ៖
     * `build-logic/src/main/groovy/java-publishcation.gradle`
     * `istad-common/istad-common-domain/build.gradle`
     * `istad-common/istad-platform-bom/build.gradle`
     * `microservices/customer-services/customer-service-domain/customer-domain-core/build.gradle`
     * `microservices/customer-services/customer-service-main/build.gradle`
   * បើកផ្ទាំង **Gradle Tool Window** នៅផ្នែកខាងស្តាំដៃ។

---

## ⏱️ តារាងបែងចែកពេលវេលា (Video Timeline)

| ឈុត (Scene) | ប្រធានបទ | រយៈពេល |
| :--- | :--- | :--- |
| **Scene 0** | សេចក្តីផ្តើម និងទិដ្ឋភាពទូទៅនៃប្រព័ន្ធ | 0:30 |
| **Scene 1** | ភារកិច្ចទី ១៖ ការ Publish Java Artifacts ទៅកាន់ Nexus Hosted Repository | 2:30 |
| **Scene 2** | ភារកិច្ចទី ២៖ ការប្រើប្រាស់ Nexus ជា Proxy Caching Repository | 2:00 |
| **Scene 3** | ភារកិច្ចទី ៣៖ ការបង្កើត, Publish និងប្រើប្រាស់ Gradle BOM (Java Platform) | 2:30 |
| **Scene 4** | សេចក្តីសង្ខេប និងគន្លឹះឆ្លើយសំណួរការពារជាមួយលោកគ្រូ | 1:00 |

---

# 🎬 ដំណើររឿងលម្អិតតាមឈុតនីមួយៗ (Scene-by-Scene Script)

---

### Scene 0: សេចក្តីផ្តើម និងទិដ្ឋភាពទូទៅ (0:00 - 0:30)

#### 🎥 អ្វីដែលត្រូវបង្ហាញលើអេក្រង់៖
* បង្ហាញអេក្រង់ IntelliJ IDEA លើគម្រោង `istad-ite-project`។
* ចង្អុលបង្ហាញ Folder សំខាន់ៗចំនួន ៣៖ `deployment/nexus`, `istad-common`, និង `microservices`។

#### 🎙️ សម្តីនិយាយក្នុងវីដេអូ (Voiceover):
> *"ជម្រាបសួរលោកគ្រូ អ្នកគ្រូ និងគណៈកម្មការវាយតម្លៃទាំងអស់គ្នា! ថ្ងៃនេះខ្ញុំសូមធ្វើការ Demo បង្ហាញអំពីប្រព័ន្ធគ្រប់គ្រង Artifact និងបណ្តា Dependencies កម្រិត Enterprise នៅក្នុងគម្រោង **ISTAD Microservices Architecture**។*
>
> *នៅក្នុងវីដេអូនេះ ខ្ញុំនឹងបង្ហាញជូននូវភារកិច្ចស្នូលចំនួន ៣៖*
> *១. **ទីមួយ** ការ Build និង Publish បណ្ណាល័យកូដរួមរបស់យើង មានដូចជា `istad-common-domain` និង `istad-common-swagger` ទៅកាន់ **Sonatype Nexus Hosted Repository**។*
> *២. **ទីពីរ** ការកំណត់រចនាសម្ព័ន្ធ Nexus ជា **Proxy Repository** ឆ្លុះពី Maven Central ដើម្បី Cache ទុកបណ្តា Third-party Libraries នៅក្នុង Local Disk ជួយកាត់បន្ថយការប្រើប្រាស់អ៊ីនធឺណិត និងបង្កើនល្បឿន Build រហូតដល់ ១០ ដង។*
> *៣. **ទីបី** ការប្រើប្រាស់ Gradle **Java Platform Plugin** ដើម្បីបង្កើត, Publish និងប្រើប្រាស់ **BOM (Bill of Materials)** ដើម្បីគ្រប់គ្រង Version នៃ Dependencies ទាំងអស់នៅកន្លែងកណ្តាលតែមួយ ដោយលុបបំបាត់បញ្ហា Version Conflict ក្នុងចំណោម Microservices ទាំងអស់។*
>
> *សូមអញ្ជើញទស្សនាការអនុវត្តជាក់ស្តែងដូចតទៅ!"*

---

### Scene 1: ភារកិច្ចទី ១ - ការ Publish Java Artifacts ទៅកាន់ Nexus (0:30 - 3:00)

#### ជំហាន ១.១៖ រចនាសម្ព័ន្ធ Deployment របស់ Nexus

#### 🎥 អ្វីដែលត្រូវបង្ហាញលើអេក្រង់៖
* បើកមើល file [deployment/nexus/docker-compose.yaml](file:///D:/ISTAD/microservices/istad-ite-project/deployment/nexus/docker-compose.yaml)។
* ប្តូរទៅកាន់ Browser បង្ហាញ Web UI របស់ Nexus: `http://localhost:28081`។

#### 🎙️ សម្តីនិយាយក្នុងវីដេអូ (Voiceover):
> *"ដំបូងបង្អស់ យើងមកពិនិត្យមើលការ Setup ប្រព័ន្ធ Sonatype Nexus។ នៅក្នុង `deployment/nexus/docker-compose.yaml` យើងបាន deploy Nexus 3 Community Edition តាមរយៈ Docker Container ដែលរត់លើ Host Port `28081` ភ្ជាប់ជាមួយ Persistent Storage Volume។*
>
> *នៅក្នុង Nexus នេះ យើងបានបែងចែក Repositories ជា ៣ ប្រភេទសំខាន់ៗ៖*
> - *`maven-releases`: ជាប្រភេទ **Hosted Repository** សម្រាប់ផ្ទុក Production Artifacts ដែលមាន Version ថេរ ដូចជា `1.0.0`។*
> - *`maven-snapshots`: ជា Hosted Repository សម្រាប់ Artifacts កំពុងស្ថិតក្នុងដំណាក់កាលអភិវឌ្ឍន៍ (Active Development)។*
> - *`maven-public`: ជាប្រភេទ **Group Repository** ដែលច្របាច់បញ្ចូលគ្នានូវ Hosted និង Proxy Repositories ឱ្យនៅក្រោម URL តែមួយ ដើម្បីងាយស្រួលឱ្យ Microservices ទាំងអស់ទាញយក។"*

---

#### ជំហាន ១.២៖ បង្ហាញ Convention Plugin (`java-publishcation.gradle`)

#### 🎥 អ្វីដែលត្រូវបង្ហាញលើអេក្រង់៖
* បើក file [build-logic/src/main/groovy/java-publishcation.gradle](file:///D:/ISTAD/microservices/istad-ite-project/build-logic/src/main/groovy/java-publishcation.gradle)។

#### 🎙️ សម្តីនិយាយក្នុងវីដេអូ (Voiceover):
> *"ដើម្បីជៀសវាងការចម្លង (Copy-Paste) កូដ Publishing ប្រមាណ ៣០ បន្ទាត់ដាក់ចូលគ្រប់ Subproject យើងបានបង្កើត **Convention Plugin** មួយឈ្មោះថា `java-publishcation.gradle` នៅក្នុង Folder `build-logic`។*
>
> *Convention Plugin នេះមានលក្ខណៈពិសេស ៣ សំខាន់៖*
> *១. **សុវត្ថិភាពលេខសម្ងាត់ (Credential Security):** វាទាញយក Username និង Password ពី Environment Variables មុនគេ ជៀសវាងការ Hardcode លេខសម្ងាត់ក្នុង Git Repository។*
> *២. **ការប្តូរ URL ដោយស្វ័យប្រវត្តិ:** បើ Version បញ្ចប់ដោយ `-SNAPSHOT` វានឹងរុញទៅកាន់ `maven-snapshots` ដោយស្វ័យប្រវត្តិ។ បើគ្មាន Snapshot ទេ វានឹងរុញទៅកាន់ `maven-releases`។*
> *៣. **Dynamic ArtifactId:** ដោយប្រើ `from(components.java)` ដោយពុំបាច់ Hardcode ឈ្មោះ ArtifactId នោះ Gradle នឹងយកឈ្មោះ Folder របស់ subproject ធ្វើជាឈ្មោះ Artifact ដោយស្វ័យប្រវត្តិតែម្តង ដូចជា `istad-common-domain` ឬ `istad-common-swagger`។"*

---

#### ជំហាន ១.៣៖ ការ Publish ជាក់ស្តែងតាមរយៈ Terminal

#### 🎥 អ្វីដែលត្រូវបង្ហាញលើអេក្រង់៖
* បើកមើល [istad-common/istad-common-domain/build.gradle](file:///D:/ISTAD/microservices/istad-ite-project/istad-common/istad-common-domain/build.gradle) និង [istad-common/istad-common-swagger/build.gradle](file:///D:/ISTAD/microservices/istad-ite-project/istad-common/istad-common-swagger/build.gradle) បង្ហាញបន្ទាត់ `id 'java-publishcation'`។
* បើក Terminal (PowerShell) នៅទីតាំង `istad-common` រួចដំណើរការ Command៖
  ```powershell
  cd D:\ISTAD\microservices\istad-ite-project\istad-common
  .\gradlew.bat :istad-common-domain:publish
  .\gradlew.bat :istad-common-swagger:publish
  ```

#### 🎙️ សម្តីនិយាយក្នុងវីដេអូ (Voiceover):
> *"ឥឡូវនេះ យើងមកធ្វើការ Publish `istad-common-domain` និង `istad-common-swagger` ទៅកាន់ Nexus ទាំងអស់គ្នា។ នៅក្នុង subproject នីមួយៗ យើងគ្រាន់តែដាក់ `id 'java-publishcation'` តែមួយបន្ទាត់គត់។*
>
> *ខ្ញុំដំណើរការ command `.\gradlew.bat :istad-common-domain:publish` និង `.\gradlew.bat :istad-common-swagger:publish`។*
>
> *Gradle ធ្វើការ Compile កូដ Java, បង្កើតឯកសារ POM, វេចខ្ចប់ជា File JAR និង Module Metadata រួចបញ្ជូនទៅកាន់ Nexus ដោយជោគជ័យ (**BUILD SUCCESSFUL** ដូចដែលបានឃើញលើអេក្រង់)។"*

---

#### ជំហាន ១.៤៖ ការផ្ទៀងផ្ទាត់លើ Nexus Web UI

#### 🎥 អ្វីដែលត្រូវបង្ហាញលើអេក្រង់៖
* ប្តូរទៅកាន់ Nexus Web UI: [http://localhost:28081](http://localhost:28081)
* ចូលទៅកាន់ **Browse** $\rightarrow$ **Browse** $\rightarrow$ ចុចលើ **`maven-releases`**
* ពន្លាតតាមលំដាប់ Folder: `kh/` $\rightarrow$ `edu/` $\rightarrow$ `istad/`
* បង្ហាញ Folder `istad-common-domain/1.0.0` និង `istad-common-swagger/1.0.0`

#### 🎙️ សម្តីនិយាយក្នុងវីដេអូ (Voiceover):
> *"ដើម្បីផ្ទៀងផ្ទាត់ យើងចូលមកកាន់ Nexus Web UI ត្រង់ម៉ឺនុយ `maven-releases` ក្រោម package `kh/edu/istad`៖*
> - *យើងឃើញ `istad-common-domain-1.0.0.jar`*
> - *និង `istad-common-swagger-1.0.0.jar`*
> - *អមជាមួយ File `.pom`, `.module`, ព្រមទាំង Checksum Files ដូចជា `.sha1` និង `.md5` យ៉ាងពេញលេញ។*
> *មានន័យថា Artifacts របស់យើងត្រូវបានផ្ទុកដោយសុវត្ថិភាពក្នុង Private Repository រួចរាល់សម្រាប់ឱ្យ Services ផ្សេងៗទាញយក។"*

---

### Scene 2: ភារកិច្ចទី ២ - ការប្រើប្រាស់ Nexus ជា Caching Proxy (3:00 - 5:00)

#### ជំហាន ២.១៖ ការរៀបចំ Proxy និង Group Repositories

#### 🎥 អ្វីដែលត្រូវបង្ហាញលើអេក្រង់៖
* នៅក្នុង Nexus Web UI ចុចលើរូបកង់ស្ពឺ (**Administration**) $\rightarrow$ **Repository** $\rightarrow$ **Repositories**។
* ចុចបង្ហាញ `maven-central` (ប្រភេទ: `proxy`, Remote URL: `https://repo.maven.apache.org/maven2/`)។
* ចុចបង្ហាញ `maven-public` (ប្រភេទ: `group`, Members: `maven-releases`, `maven-central`, `maven-snapshots`)។

#### 🎙️ សម្តីនិយាយក្នុងវីដេអូ (Voiceover):
> *"ឥឡូវនេះ យើងចូលមកដល់ភារកិច្ចទី ២៖ ការប្រើប្រាស់ Nexus ជា Caching Proxy Repository។*
>
> *នៅក្នុងការអភិវឌ្ឍជាក់ស្តែង ប្រសិនបើ developer គ្រប់រូប ឬ CI/CD Server ត្រូវទាញយក dependencies ពីអ៊ីនធឺណិតខាងក្រៅរាល់ពេល build វានឹងធ្វើឱ្យខាតបង់ Bandwidth និងប្រឈមហានិភ័យពេលដែល Maven Central គាំង ឬរអាក់រអួល។*
>
> *ដើម្បីដោះស្រាយបញ្ហានេះ យើងបានបង្កើត `maven-central` ជា **Proxy Repository** ដែលចង្អុលទៅកាន់ `repo.maven.apache.org` ហើយដាក់វាបញ្ចូលក្នុង **Group Repository** ឈ្មោះ `maven-public`។ គ្រប់ Microservices ទាំងអស់នៅក្នុងគម្រោង គឺចង្អុលទាញយកតាមរយៈ URL របស់ `maven-public` នេះតែមួយគត់។"*

---

#### ជំហាន ២.២៖ ការតេស្តទាញយក Artifact តាមរយៈ Group Repository (Download istad-common-domain)

#### 🎥 អ្វីដែលត្រូវបង្ហាញលើអេក្រង់៖
* បើក Terminal PowerShell រួចដំណើរការ curl ទាញយក `istad-common-domain` តាមរយៈ Nexus Group Repository (`maven-public`)៖
  ```powershell
  curl.exe -s http://localhost:28081/repository/maven-public/kh/edu/istad/istad-common-domain/1.0.0/istad-common-domain-1.0.0.jar -o istad-common-domain-1.0.0.jar
  ls istad-common-domain-1.0.0.jar
  ```
* ប្តូរទៅកាន់ Nexus Web UI: **Browse** $\rightarrow$ **`maven-public`** $\rightarrow$ ពន្លាត `kh/` $\rightarrow$ `edu/` $\rightarrow$ `istad/` $\rightarrow$ `istad-common-domain/` $\rightarrow$ `1.0.0/`។

#### 🎙️ សម្តីនិយាយក្នុងវីដេអូ (Voiceover):
> *"ឥឡូវនេះ យើងមកធ្វើតេស្តជាក់ស្តែងក្នុងការទាញយក Artifact ចេញពី Group Repository គឺ `maven-public`។ ខ្ញុំសាកល្បងដំណើរការ command curl ដើម្បីទាញយកបណ្ណាល័យ `istad-common-domain:1.0.0` ដែលយើងបាន Publish ចូលទៅក្នុង Hosted Repository មុននេះបន្តិច។*
>
> *ខ្ញុំដំណើរការ command `curl` តាមរយៈ URL របស់ `maven-public`៖*
>
> *ដូចដែលបានឃើញលើអេក្រង់ file `istad-common-domain-1.0.0.jar` ទំហំប្រមាណ 9.5 KB ត្រូវបានទាញយកមកយ៉ាងរហ័ស និងជោគជ័យ។*
>
> *ចំណុចសំខាន់នៅត្រង់នេះគឺ `maven-public` ជា Group Repository ដែលបានច្របាច់បញ្ចូលគ្នានូវ `maven-releases` (Hosted) និង `maven-central` (Proxy Caching)។ ដូច្នេះរាល់ Microservice ទាំងអស់នៅក្នុងគម្រោង គ្រាន់តែចង្អុលមកកាន់ endpoint `maven-public` តែមួយគត់ គឺអាចទាញយកបានទាំង internal libraries របស់យើង (`istad-common-domain`) និង external dependencies ពី Maven Central យ៉ាងរលូន ដោយមិនបាច់បារម្ភរឿងកំណត់ URL របស់ repository ច្រើនដាច់ដោយឡែកពីគ្នានោះឡើយ។"*

---

### Scene 3: ភារកិច្ចទី ៣ - ការបង្កើត, Publish និងប្រើប្រាស់ Gradle BOM (5:00 - 7:30)

#### ជំហាន ៣.១៖ អ្វីជា BOM និងបញ្ហាដែលវាដោះស្រាយ

#### 🎥 អ្វីដែលត្រូវបង្ហាញលើអេក្រង់៖
* បើកមើល [istad-common/istad-platform-bom/build.gradle](file:///D:/ISTAD/microservices/istad-ite-project/istad-common/istad-platform-bom/build.gradle)។

#### 🎙️ សម្តីនិយាយក្នុងវីដេអូ (Voiceover):
> *"បន្តមកទៀត គឺភារកិច្ចទី ៣៖ ការគ្រប់គ្រង Version កណ្តាលតាមរយៈ **BOM (Bill of Materials)**។*
>
> *នៅក្នុងស្ថាបត្យកម្ម Microservices បើ Service A ប្រើ `common-domain:1.0.0` ហើយ Service B បែរជាប្រើ `common-domain:1.0.2` នោះវានឹងបង្កើតឱ្យមានបញ្ហា Version Incompatibility ឬហៅថា 'Jar Hell' ដែលនាំឱ្យកើត runtime error ដូចជា `NoSuchMethodError`។*
>
> *ដើម្បីធានាថាគ្រប់ Microservices ទាំងអស់ប្រើប្រាស់ Version ត្រូវគ្នាជានិច្ច យើងបានបង្កើត Module ពិសេសមួយឈ្មោះថា `istad-platform-bom` ដោយប្រើ Gradle **Java Platform Plugin** (`id 'java-platform'`)។"*

---

#### ជំហាន ៣.២៖ ការពិនិត្យមើល Dependency Constraints ក្នុង BOM

#### 🎥 អ្វីដែលត្រូវបង្ហាញលើអេក្រង់៖
* Highlight បន្ទាត់ ១៣ ដល់ ២៧ ក្នុង [istad-common/istad-platform-bom/build.gradle](file:///D:/ISTAD/microservices/istad-ite-project/istad-common/istad-platform-bom/build.gradle)៖
  ```groovy
  dependencies {
      constraints {
          api 'kh.edu.istad:istad-common-domain:1.0.0'
          api 'kh.edu.istad:istad-common-swagger:1.0.0'
          api 'kh.edu.istad:istad-common-webflux:1.0.0'
          api 'org.apache.commons:commons-lang3:3.14.0'
          api 'com.google.guava:guava:33.2.1-jre'
      }
  }
  ```

#### 🎙️ សម្តីនិយាយក្នុងវីដេអូ (Voiceover):
> *"សូមចាប់អារម្មណ៍ថា Module នេះ **គ្មានផ្ទុកកូដ Java ឡើយ** ហើយក៏ **មិនបង្កើតជា File JAR ដែរ**។ វាដើរតួជា Platform កំណត់ច្បាប់ Version តែប៉ុណ្ណោះ។*
>
> *នៅក្នុងប្លុក `constraints` យើងបានកំណត់ចាក់សោ Version យ៉ាងជាក់លាក់សម្រាប់គ្រប់ Shared Libraries របស់ ISTAD និង Third-party Libraries ទាំងអស់។"*

---

#### ជំហាន ៣.៣៖ ការ Publish BOM ទៅកាន់ Nexus

#### 🎥 អ្វីដែលត្រូវបង្ហាញលើអេក្រង់៖
* ដំណើរការ command ក្នុង Terminal៖
  ```powershell
  .\gradlew.bat :istad-platform-bom:publish
  ```
* ប្តូរទៅកាន់ Nexus UI: **`maven-releases`** $\rightarrow$ `kh/edu/istad/istad-platform-bom/1.0.0/`។
* បង្ហាញ File `istad-platform-bom-1.0.0.pom` (packaging type: `pom`)។

#### 🎙️ សម្តីនិយាយក្នុងវីដេអូ (Voiceover):
> *"យើងធ្វើការ Publish BOM ទៅកាន់ Nexus ដោយរត់ `.\gradlew.bat :istad-platform-bom:publish`។*
>
> *នៅលើ Nexus ក្នុង `maven-releases` យើងទទួលបាន File `istad-platform-bom-1.0.0.pom` ដែល constraints ទាំងអស់ត្រូវបានបម្លែងទៅជាប្លុក `<dependencyManagement>` តាមស្តង់ដារ Maven ដែលអាចឱ្យទាំងគម្រោង Gradle និង Maven ប្រើប្រាស់បាន។"*

---

#### ជំហាន ៣.៤៖ ការប្រើប្រាស់ BOM នៅក្នុង `customer-services` (ភស្តុតាងជាក់ស្តែង)

#### 🎥 អ្វីដែលត្រូវបង្ហាញលើអេក្រង់៖
* បើក file [microservices/customer-services/customer-service-domain/customer-domain-core/build.gradle](file:///D:/ISTAD/microservices/istad-ite-project/microservices/customer-services/customer-service-domain/customer-domain-core/build.gradle)៖
  ```groovy
  dependencies {
      api platform(libs.istad.platform.bom)
      api 'kh.edu.istad:istad-common-domain' // គ្មានដាក់លេខ Version ឡើយ!
  }
  ```
* បើក file [microservices/customer-services/customer-service-main/build.gradle](file:///D:/ISTAD/microservices/istad-ite-project/microservices/customer-services/customer-service-main/build.gradle)៖
  ```groovy
  dependencies {
      implementation platform(libs.istad.platform.bom)
      implementation 'kh.edu.istad:istad-common-swagger' // គ្មានដាក់លេខ Version ឡើយ!
  }
  ```
* នៅក្នុង IntelliJ IDEA បើកផ្ទាំង **Gradle Tool Window** $\rightarrow$ `customer-services` $\rightarrow$ `customer-domain-core` $\rightarrow$ **Dependencies** $\rightarrow$ **`compileClasspath`**។

#### 🎙️ សម្តីនិយាយក្នុងវីដេអូ (Voiceover):
> *"ឥឡូវនេះ សូមមើលរបៀបដែល Microservice របស់យើងយក BOM នេះទៅប្រើប្រាស់!*
>
> *នៅក្នុង `customer-domain-core` យើងគ្រាន់តែ import BOM តាមរយៈ `api platform(libs.istad.platform.bom)`។*
>
> *បន្ទាប់មក នៅពេលយើងប្រកាស dependency `'kh.edu.istad:istad-common-domain'` ឬ `'kh.edu.istad:istad-common-swagger'` គឺ **យើងមិនបាច់ដាក់លេខ Version ឡើយ!***
>
> *មើលនៅក្នុង Dependency Tree របស់ Gradle យើងឃើញច្បាស់ណាស់៖*
> ```text
> +--- kh.edu.istad:istad-platform-bom:1.0.0
> |    +--- kh.edu.istad:istad-common-domain:1.0.0 (c)
> |    \--- kh.edu.istad:istad-common-swagger:1.0.0 (c)
> \--- kh.edu.istad:istad-common-domain -> 1.0.0
> ```
> *សញ្ញា `(c)` នេះបញ្ជាក់ថា Version នេះត្រូវបានកំណត់ និងគ្រប់គ្រងដោយផ្ទាល់ចេញពី BOM របស់ Nexus!*
>
> *នៅថ្ងៃក្រោយ ប្រសិនបើយើងចង់ Upgrade version របស់បណ្ណាល័យណាមួយ គឺយើងគ្រាន់តែដូរលេខ Version នៅក្នុង `istad-platform-bom` តែមួយកន្លែង ហើយ publish ជាការស្រេច។ គ្រប់ Microservices ទាំងអស់នឹងទទួលបាន Version ថ្មីដោយស្វ័យប្រវត្តិតែម្តង។"*

---

### Scene 4: សេចក្តីសង្ខេប និងសំណួរការពារជាមួយលោកគ្រូ (7:30 - 8:30)

#### 🎥 អ្វីដែលត្រូវបង្ហាញលើអេក្រង់៖
* បង្ហាញអេក្រង់ដើមរបស់គម្រោង និងស្ថានភាព Build ជោគជ័យ។

#### 🎙️ សម្តីនិយាយក្នុងវីដេអូ (Voiceover):
> *"ជាសេចក្តីសង្ខេប៖*
> *១. យើងបានបង្កើត Pipeline សម្រាប់ Publish Artifacts ទៅកាន់ Sonatype Nexus ប្រកបដោយសុវត្ថិភាព និងភាពស្អាតតាមរយៈ Convention Plugins។*
> *២. យើងបានប្រើប្រាស់ Nexus ជា Caching Proxy ដើម្បីបង្កើនល្បឿន និងធានានិរន្តរភាពនៃការ Build ពេលគ្មានអ៊ីនធឺណិត។*
> *៣. យើងបានគ្រប់គ្រង Version កណ្តាលនៃប្រព័ន្ធទាំងមូលតាមរយៈ Gradle Java Platform BOM ដោយជោគជ័យ។*
>
> *ខ្ញុំសូមបញ្ចប់ការ Demo ត្រឹមនេះ ហើយខ្ញុំរីករាយនឹងឆ្លើយរាល់សំណួររបស់លោកគ្រូអ្នកគ្រូ។ សូមអរគុណច្រើន!"*

---

## 💡 គន្លឹះត្រៀមឆ្លើយសំណួរការពារជាមួយលោកគ្រូ (Defense Q&A)

### សំណួរទី ១៖ *"ហេតុអ្វីបានជាប្អូនប្រើ `java-platform` plugin ក្នុងការបង្កើត BOM ជាជាងការប្រើ Spring Dependency Management Plugin?"*
* **ចម្លើយ:** `java-platform` គឺជា Plugin ផ្លូវការ និងជា Standard របស់ Gradle ផ្ទាល់។ វាបង្កើត File POM សុទ្ធស្របតាមស្តង់ដារ Maven ដោយពុំចាំបាច់ពឹងផ្អែកលើ External Plugin របស់ Spring ឡើយ ហើយវាអាចប្រើប្រាស់បានទាំងជាមួយគម្រោង Gradle និង Maven យ៉ាងរលូន។

### សំណួរទី ២៖ *"តើ `maven-releases` និង `maven-snapshots` ក្នុង Nexus ខុសគ្នាយ៉ាងដូចម្តេច?"*
* **ចម្លើយ:** `maven-releases` គឺសម្រាប់ផ្ទុក Artifact ផ្លូវការ (ដូចជា `1.0.0`) ដែលជាប្រភេទ Immutable ពោលគឺ Publish រួចមិនអាចកែប្រែ ឬ override បានឡើយ។ ចំណែក `maven-snapshots` គឺសម្រាប់កូដកំពុងអភិវឌ្ឍន៍ (ដូចជា `1.0.0-SNAPSHOT`) ដែលអាច Publish ជាន់លើបាន ដើម្បីឱ្យក្រុមការងារធ្វើតេស្តរាល់ថ្ងៃបានដោយមិនបាច់ដំឡើង Version រហូត។

### សំណួរទី ៣៖ *"ហេតុអ្វីបានជា Microservices ចង្អុល Repository ទៅកាន់ `maven-public` មិនចង្អុលទៅ `maven-releases` ឬ `maven-central` ដោយផ្ទាល់?"*
* **ចម្លើយ:** `maven-public` គឺជា **Group Repository** ដែលច្របាច់បញ្ចូលទាំង Hosted Repositories (`maven-releases`, `maven-snapshots`) និង Proxy Repositories (`maven-central`) ឱ្យស្ថិតក្រោម URL តែមួយ។ ដូច្នេះ Microservices របស់យើងគ្រាន់តែកំណត់ URL មួយគត់នេះ គឺអាចទាញយកបានទាំង internal libraries របស់យើង និង third-party libraries ពីខាងក្រៅបានទាំងអស់។

### សំណួរទី ៤៖ *"តើ Gradle ធ្វើដូចម្តេចដើម្បីដឹងថាពេលណាត្រូវប្រើកូដក្នុងម៉ាស៊ីន (Local Code) និងពេលណាត្រូវទាញយកពី Nexus?"*
* **ចម្លើយ:** តាមរយៈមុខងារ **Gradle Composite Build** នៅក្នុង `settings.gradle`។ កាលណាមាន `includeBuild 'istad-common'` គឺ Gradle នឹងធ្វើ **Dependency Substitution** ដោយស្វ័យប្រវត្តិ ដោយយកកូដ folder ក្នុងម៉ាស៊ីនមកប្រើដើម្បីងាយស្រួល edit។ ប៉ុន្តែនៅពេលយើង Comment ចោល ឬនៅក្នុង CI/CD Pipeline គឺ Gradle នឹងរត់ទៅទាញយក File JAR ពី Nexus តាមរយៈ HTTP វិញ។
