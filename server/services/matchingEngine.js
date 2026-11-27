/**
 * Smart Pharmacy Matching Engine (Innovation 5 & Innovation 1)
 * Evaluates and scores pharmacies stocking a target medicine based on:
 * 1. Available Stock & Freshness (High weight)
 * 2. Proximity / Distance (High weight)
 * 3. Price Competitiveness (Medium weight)
 * 4. Pharmacy Verification & Open Status (Essential filters/boosters)
 */

// Haversine formula to compute distance in kilometers
const calculateDistanceKm = (lat1, lon1, lat2, lon2) => {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 5.0; // Default approximation if GPS absent
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(1));
};

// Compute Freshness label based on minutes since last inventory update
const getFreshnessDetails = (lastUpdatedDate) => {
  if (!lastUpdatedDate) {
    return {
      statusText: 'Availability Unconfirmed',
      timeText: 'Update pending',
      badgeColor: 'lowstock',
      freshnessScore: 0.4,
    };
  }

  const diffMs = Date.now() - new Date(lastUpdatedDate).getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMins / 60);

  if (diffMins < 15) {
    return {
      statusText: 'Stock Verified Fresh',
      timeText: `Updated ${diffMins <= 1 ? 'just now' : `${diffMins} mins ago`}`,
      badgeColor: 'instock',
      freshnessScore: 1.0,
    };
  } else if (diffMins < 60) {
    return {
      statusText: 'Recent Stock',
      timeText: `Updated ${diffMins} mins ago`,
      badgeColor: 'instock',
      freshnessScore: 0.85,
    };
  } else if (diffHours < 24) {
    return {
      statusText: 'Reported Today',
      timeText: `Updated ${diffHours} hr${diffHours > 1 ? 's' : ''} ago`,
      badgeColor: 'info',
      freshnessScore: 0.65,
    };
  } else {
    return {
      statusText: 'Availability Unconfirmed',
      timeText: `Updated ${Math.floor(diffHours / 24)} days ago`,
      badgeColor: 'lowstock',
      freshnessScore: 0.4,
    };
  }
};

/**
 * Score and rank candidate pharmacies stocking a medicine
 * @param {Array} pharmacyInventories - Joined array of pharmacy details + inventory records
 * @param {Object} userCoords - [longitude, latitude] of requester (patient or doctor search)
 * @param {Number} requiredQuantity - default 1
 */
exports.rankPharmacies = (pharmacyInventories, userCoords = [85.8245, 20.2961], requiredQuantity = 1) => {
  const [userLng, userLat] = userCoords;

  const scoredList = pharmacyInventories.map((entry) => {
    const pharmacy = entry.pharmacy;
    const user = pharmacy.user || {};
    const pharmCoords = user.address?.location?.coordinates || [85.8245, 20.2961];
    const distanceKm = calculateDistanceKm(userLat, userLng, pharmCoords[1], pharmCoords[0]);

    const freshness = getFreshnessDetails(entry.lastUpdated || pharmacy.lastInventoryUpdate);
    const availableQty = entry.totalAvailableQuantity || 0;
    const price = entry.sellingPrice || entry.medicine?.standardPriceMRP || 100;
    const isOpen = pharmacy.isOpen !== false;
    const isVerified = user.verificationStatus === 'verified';

    // Scoring components (Scale 0 - 100)
    // 1. Availability score (35%)
    let stockScore = 0;
    if (availableQty >= requiredQuantity * 2) {
      stockScore = 35;
    } else if (availableQty >= requiredQuantity) {
      stockScore = 28;
    } else if (availableQty > 0) {
      stockScore = 15;
    } else {
      stockScore = 0;
    }

    // 2. Distance score (30%) - closer gets higher score (within 25km max scale)
    const distanceScore = Math.max(0, 30 - (distanceKm * 1.2));

    // 3. Freshness score (15%)
    const freshnessScore = freshness.freshnessScore * 15;

    // 4. Open status & verification (20%)
    let reliabilityScore = 0;
    if (isOpen) reliabilityScore += 10;
    if (isVerified) reliabilityScore += 10;

    const totalMatchScore = Math.min(100, Math.round(stockScore + distanceScore + freshnessScore + reliabilityScore));

    // Generate clear human-understandable recommendation rationale
    const rationales = [];
    if (availableQty >= requiredQuantity) rationales.push(`has ${availableQty} units confirmed in stock`);
    if (distanceKm <= 5) rationales.push(`is very close (${distanceKm} km away)`);
    else rationales.push(`is ${distanceKm} km away`);
    if (isOpen) rationales.push('currently open');
    if (freshness.freshnessScore >= 0.8) rationales.push('fresh inventory update');
    if (isVerified) rationales.push('drug licence verified');

    const recommendationReason = `Recommended because this pharmacy ${rationales.slice(0, 3).join(', ')}.`;

    return {
      ...entry,
      distanceKm,
      isOpen,
      isVerified,
      freshness,
      matchScore: totalMatchScore,
      recommendationReason,
      pharmacyContact: pharmacy.contactNumber || user.mobile,
      pharmacyAddress: user.address?.fullAddress || `${user.address?.village || ''}, ${user.address?.district || 'Khordha'}`,
      pharmacyCoords: pharmCoords,
    };
  });

  // Sort descending by matchScore
  return scoredList.sort((a, b) => b.matchScore - a.matchScore);
};

exports.calculateDistanceKm = calculateDistanceKm;
exports.getFreshnessDetails = getFreshnessDetails;
