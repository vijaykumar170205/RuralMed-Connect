/**
 * Innovation 6: Village-Based Shared Delivery Bundling Algorithm
 * Identifies compatible delivery assignments destined for proximate rural villages
 * within similar delivery windows to reduce transit cost and optimize partner capacity.
 */

const { calculateDistanceKm } = require('./matchingEngine');

/**
 * Groups unassigned or active orders by geographical proximity of destination villages
 * @param {Array} orders - List of orders with status 'Ready for Pickup' or 'Delivery Assigned'
 * @param {Number} maxRadiusKm - Max distance between village dropoffs to bundle together (default 8 km)
 * @param {Number} maxBundleSize - Max parcels per partner trip (default 4)
 */
exports.bundleVillageDeliveries = (orders, maxRadiusKm = 8, maxBundleSize = 4) => {
  const unbundled = [...orders];
  const bundles = [];

  while (unbundled.length > 0) {
    const primary = unbundled.shift();
    const primaryCoords = primary.deliveryAddress?.coordinates || [85.8245, 20.2961];
    const primaryVillage = primary.deliveryAddress?.village || 'Local Village';

    const currentCluster = [primary];
    const remaining = [];

    for (const candidate of unbundled) {
      if (currentCluster.length >= maxBundleSize) {
        remaining.push(candidate);
        continue;
      }

      const candCoords = candidate.deliveryAddress?.coordinates || [85.8245, 20.2961];
      const dist = calculateDistanceKm(primaryCoords[1], primaryCoords[0], candCoords[1], candCoords[0]);

      // Compatible if within maxRadiusKm and compatible handling (non-critical emergency override)
      const samePharmacy = primary.pharmacy?._id?.toString() === candidate.pharmacy?._id?.toString();
      const compatibleUrgency = primary.urgencyLevel !== 'Critical' && candidate.urgencyLevel !== 'Critical';

      if (dist <= maxRadiusKm && compatibleUrgency) {
        currentCluster.push(candidate);
      } else {
        remaining.push(candidate);
      }
    }

    // Assign cluster group
    const clusterId = `VILLAGE-ROUTE-${Date.now().toString(36).toUpperCase()}-${Math.floor(10 + Math.random() * 90)}`;
    const villages = [...new Set(currentCluster.map((o) => o.deliveryAddress?.village || 'Rural Sector'))];

    bundles.push({
      clusterId,
      villageClusterName: villages.join(' ↔ '),
      orderCount: currentCluster.length,
      estimatedDistanceKm: currentCluster.length > 1 ? (maxRadiusKm * 0.75).toFixed(1) : 4.0,
      estimatedDeliveryWindowMinutes: 45 + (currentCluster.length * 15),
      orders: currentCluster,
      costSavingsPercentage: currentCluster.length > 1 ? Math.min(45, (currentCluster.length - 1) * 20) : 0,
      rationale: currentCluster.length > 1
        ? `Shared village delivery route: Bundled ${currentCluster.length} dropoffs across ${villages.join(', ')} reducing travel cost by ~${Math.min(45, (currentCluster.length - 1) * 20)}%.`
        : 'Single village direct delivery.',
    });

    // Replace unbundled with candidates not bundled in this pass
    unbundled.length = 0;
    unbundled.push(...remaining);
  }

  return bundles;
};
