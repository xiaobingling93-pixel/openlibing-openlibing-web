const GATEWAY = '/gateway';
const SBOM = GATEWAY + '/openlibing-sbom';
const LOCAL = '/local';

export const QUERY_PRODUCT_CONFIG = SBOM + '/sbom-api/queryProductConfig';
export const QUERY_PRODUCT_ATTR = SBOM + '/sbom-api/queryProduct';
export const QUERY_PRODUCT_STATISTICS = SBOM + '/sbom-api/queryProductStatistics';
export const QUERY_SBOM_PACKAGES = SBOM + '/sbom-api/querySbomPackageList';
export const QUERY_VULNERABILITY = SBOM + '/sbom-api/queryVulnerability';
export const QUERY_PACKAGE_VULNERABILITY = SBOM + '/sbom-api/queryPackageVulnerability';
export const QUERY_VUL_IMPACT = SBOM + '/sbom-api/queryVulImpact';
export const QUERY_SBOM_PACKAGE_BY_PACKAGE = SBOM + '/sbom-api/querySbomPackageByPackage';
export const QUERY_PACKAGE_STATISTICS = SBOM + '/sbom-api/queryPackageStatistics';
export const QUERY_PACKAGE_BINARY_MANAGEMENT = SBOM + '/sbom-api/queryPackageBinaryManagement';
export const QUERY_UPSTREAM_AND_PATCH_INFO = SBOM + '/sbom-api/queryUpstreamAndPatchInfo';
export const QUERY_PACKAGE_LICENSE_AND_COPYRIGHT = SBOM + '/sbom-api/queryPackageLicenseAndCopyright';
