const fs = require("node:fs/promises")
const path = require("node:path")
const {
	AndroidConfig,
	withAndroidManifest,
	withDangerousMod,
} = require("@expo/config-plugins")

const backupRules = `<?xml version="1.0" encoding="utf-8"?>
<full-backup-content>
  <exclude domain="root" path="."/>
  <exclude domain="file" path="."/>
  <exclude domain="database" path="."/>
  <exclude domain="sharedpref" path="."/>
  <exclude domain="external" path="."/>
  <exclude domain="device_root" path="."/>
  <exclude domain="device_file" path="."/>
  <exclude domain="device_database" path="."/>
  <exclude domain="device_sharedpref" path="."/>
</full-backup-content>
`

const dataExtractionRules = `<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
  <cloud-backup>
    <exclude domain="root" path="."/>
    <exclude domain="file" path="."/>
    <exclude domain="database" path="."/>
    <exclude domain="sharedpref" path="."/>
    <exclude domain="external" path="."/>
    <exclude domain="device_root" path="."/>
    <exclude domain="device_file" path="."/>
    <exclude domain="device_database" path="."/>
    <exclude domain="device_sharedpref" path="."/>
  </cloud-backup>
  <device-transfer>
    <exclude domain="root" path="."/>
    <exclude domain="file" path="."/>
    <exclude domain="database" path="."/>
    <exclude domain="sharedpref" path="."/>
    <exclude domain="external" path="."/>
    <exclude domain="device_root" path="."/>
    <exclude domain="device_file" path="."/>
    <exclude domain="device_database" path="."/>
    <exclude domain="device_sharedpref" path="."/>
  </device-transfer>
</data-extraction-rules>
`

function configureManifest(config) {
	return withAndroidManifest(config, (currentConfig) => {
		const application =
			AndroidConfig.Manifest.getMainApplicationOrThrow(
				currentConfig.modResults,
			)

		application.$["android:fullBackupContent"] = "@xml/backup_rules"
		application.$["android:dataExtractionRules"] =
			"@xml/data_extraction_rules"

		return currentConfig
	})
}

function writeBackupRules(config) {
	return withDangerousMod(config, [
		"android",
		async (currentConfig) => {
			const resourceDirectory = path.join(
				currentConfig.modRequest.projectRoot,
				"android/app/src/main/res/xml",
			)

			await fs.mkdir(resourceDirectory, { recursive: true })
			await fs.writeFile(
				path.join(resourceDirectory, "backup_rules.xml"),
				backupRules,
			)
			await fs.writeFile(
				path.join(resourceDirectory, "data_extraction_rules.xml"),
				dataExtractionRules,
			)

			return currentConfig
		},
	])
}

module.exports = (config) =>
	writeBackupRules(configureManifest(config))
