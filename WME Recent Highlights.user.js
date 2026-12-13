// ==UserScript==
// @name         WME Recent Highlights
// @namespace    https://github.com/Autotourist/WME-Recent-Highlights
// @version      2026.12.13.1
// @license      GPL-3.0-or-later
// @description  Highlights recent changes with multi-level checkbox filter.
// @author       Autotourist
// @match               https://www.waze.com/*/editor*
// @match               https://www.waze.com/editor*
// @match               https://beta.waze.com/*/editor*
// @match               https://beta.waze.com/editor*
// @exclude      https://www.waze.com/user/editor*
// @require      https://greasyfork.org/scripts/24851-wazewrap/code/WazeWrap.js
// @grant        none
// @icon         data:image/svg+xml;charset=utf-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='14' fill='%231e88e5'/><text x='32' y='34' dominant-baseline='central' text-anchor='middle' fill='white' font-family='sans-serif' font-size='34' font-weight='bold'>Ат</text></svg>
// ==/UserScript==

(function() {
    'use strict';

    const SCRIPT_NAME = "Recent_Highlights";
    const TAB_NAME = "RPSH 🕵️";

    let placesLayer, segmentsLayer;
    let lastEditorsHash = "";

    let settings = {
        days: 30,
        useDateFilter: true,
        showPlaces: true,
        showSegments: true,
        segmentColor: '#FF0000',
        selectedLevels: [0, 1, 2, 3, 4, 5],
        filterUser: "",
        filterMode: 'include',
        levelFilterType: 'editor' // 'editor' или 'lock'
    };

    let userCache = JSON.parse(localStorage.getItem('rph_user_database') || '{}');

    const iconNew = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgd2lkdGg9IjQ4IiBoZWlnaHQ9IjQ4Ij48cGF0aCBmaWxsPSIjMDBCQjAwIiBzdHJva2U9IiNGRkYiIHN0cm9rZS13aWR0aD0iMiIgZD0iTTEyIDJDNy41IDIgNCA1LjYgNCAxMGMwIDUuNSA4IDEyIDggMTJzOC02LjUgOC0xMmMwLTQuNC0zLjUtOC04LTh6Ii8+PHRleHQgeD0iMTIiIHk9IjE0IiBmb250LXNpemU9IjEwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjRkZGIiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC13ZWlnaHQ9ImJvbGQiPk48L3RleHQ+PC9zdmc+';
    const iconUpdated = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgd2lkdGg9IjQ4IiBoZWlnaHQ9IjQ4Ij48cGF0aCBmaWxsPSIjRkY4ODAwIiBzdHJva2U9IiNGRkYiIHN0cm9rZS13aWR0aD0iMiIgZD0iTTEyIDJDNy41IDIgNCA1LjYgNCAxMGMwIDUuNSA4IDEyIDggMTJzOC02LjUgOC0xMmMwLTQuNC0zLjUtOC04LTh6Ii8+PHRleHQgeD0iMTIiIHk9IjE0IiBmb250LXNpemU9IjEwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjRkZGIiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC13ZWlnaHQ9ImJvbGQiPlU8L3RleHQ+PC9zdmc+';

    function saveSettings() {
        localStorage.setItem('autotourist_rph_settings_v2', JSON.stringify(settings));
        localStorage.setItem('rph_user_database', JSON.stringify(userCache));

        if (segmentsLayer && placesLayer) {
            W.map.removeLayer(segmentsLayer);
            W.map.removeLayer(placesLayer);
            initLayers();
        }
        scanMap();
    }

    function getProp(obj, key) {
        if (!obj) return null;
        let val = null;

        let getterName = 'get' + key.charAt(0).toUpperCase() + key.slice(1);
        if (typeof obj[getterName] === 'function') {
            val = obj[getterName]();
            if (val !== null && val !== undefined) return val;
        }
        if (typeof obj.get === 'function') {
            val = obj.get(key);
            if (val !== null && val !== undefined) return val;
        }
        if (obj.attributes && obj.attributes[key] !== undefined) return obj.attributes[key];
        if (obj.properties && obj.properties[key] !== undefined) return obj.properties[key];
        return obj[key];
    }

    function getModelRepo(type) {
        let repo = null;
        if (typeof W.model.getTopState === 'function') {
            let topState = W.model.getTopState();
            if (topState) {
                if (type === 'segments') repo = topState.segments;
                else if (type === 'places') repo = topState.venues || topState.places;
                else if (type === 'users') repo = topState.users;
            }
        }
        if (!repo) {
            if (type === 'segments') repo = W.model.segments;
            else if (type === 'places') repo = W.model.venues || W.model.places;
            else if (type === 'users') repo = W.model.users;
        }
        return repo;
    }

    function getUserInfo(userId, embeddedName) {
        let name = embeddedName;
        let rank = 0;
        let isStaff = false;

        if (userId) {
            let usersRepo = getModelRepo('users');
            let userObj = null;

            if (usersRepo) {
                try {
                    if (typeof usersRepo.getObjectById === 'function') userObj = usersRepo.getObjectById(userId);
                    else if (typeof usersRepo.getItemById === 'function') userObj = usersRepo.getItemById(userId);
                    else if (usersRepo.objects) userObj = (usersRepo.objects instanceof Map) ? usersRepo.objects.get(userId) : usersRepo.objects[userId];
                    else if (usersRepo instanceof Map) userObj = usersRepo.get(userId);
                    else if (typeof usersRepo === 'object' && usersRepo[userId]) userObj = usersRepo[userId];
                } catch(e) {}

                if (userObj) {
                    let objName = getProp(userObj, 'userName');
                    if (objName) name = objName;

                    let r = getProp(userObj, 'rank');
                    if (r !== null && r !== undefined) rank = r;
                    else {
                        let nl = getProp(userObj, 'normalizedLevel');
                        if (nl !== null && nl !== undefined) rank = nl - 1;
                    }

                    let staff = getProp(userObj, 'isStaff');
                    if (staff) isStaff = true;
                }
            }

            let cached = userCache[userId];
            if (cached) {
                if (typeof cached === 'string') {
                    if (!name) name = cached;
                } else {
                    if (!name) name = cached.n;
                    if (!userObj) {
                        rank = cached.r || 0;
                        isStaff = cached.s || false;
                    }
                }
            }

            userCache[userId] = { n: name, r: rank, s: isStaff };
        }

        return { id: userId, name: name || `ID: ${userId}`, rank: rank, isStaff: isStaff };
    }

    function updateDropdownUI(visibleEditorsMap) {
        let selectEl = document.getElementById('rphUserSelect');
        if (!selectEl) return;

        let editorsArray = Array.from(visibleEditorsMap.values());
        editorsArray.sort((a, b) => a.name.localeCompare(b.name));

        let currentHash = editorsArray.map(e => e.id).join(',');
        if (currentHash === lastEditorsHash) return;
        lastEditorsHash = currentHash;

        let currentValue = String(settings.filterUser);
        let html = `<option value="">-- All Editors (No Filter) --</option>`;

        editorsArray.forEach(e => {
            html += `<option value="${e.id}">${e.name}</option>`;
        });

        let $select = $(selectEl);
        $select.off('change');

        selectEl.innerHTML = html;
        selectEl.value = currentValue;

        $select.on('change', function() {
            settings.filterUser = this.value;
            updateUIState();
            saveSettings();
        });
    }

    function isUserAllowed(editorInfo) {
        if (!settings.filterUser) {
            return settings.filterMode === 'include';
        }
        if (!editorInfo.id) {
            return settings.filterMode !== 'include';
        }
        const isMatch = (String(editorInfo.id) === String(settings.filterUser));
        return settings.filterMode === 'include' ? isMatch : !isMatch;
    }

    function extractItems(repository) {
        if (!repository) return [];
        try {
            if (typeof repository.getObjectArray === 'function') return repository.getObjectArray();
            if (typeof repository.getObjects === 'function') return repository.getObjects();
            if (typeof repository.getItems === 'function') return repository.getItems();
            if (repository.objects) {
                if (repository.objects instanceof Map) return Array.from(repository.objects.values());
                return Object.values(repository.objects);
            }
            if (repository.models) return repository.models;
            if (Array.isArray(repository)) return repository;
        } catch (e) {
            console.warn("RPSH: Error extracting items", e);
        }
        return [];
    }

    function convertGeoJSONToOL(geo) {
        if (!geo) return null;
        if (typeof geo.clone === 'function' && geo.CLASS_NAME) return geo.clone();

        if (typeof geo === 'string') {
            try { geo = JSON.parse(geo); } catch (e) { return null; }
        }

        if (geo.coordinates === undefined && geo.geometry && geo.geometry.coordinates) {
            geo = geo.geometry;
        }

        let type = geo.type;
        let coords = geo.coordinates;

        if (!type && Array.isArray(coords) && coords.length > 0) {
            if (typeof coords[0] === 'number') type = 'Point';
            else if (Array.isArray(coords[0]) && typeof coords[0][0] === 'number') type = 'LineString';
            else if (Array.isArray(coords[0]) && Array.isArray(coords[0][0])) type = 'Polygon';
        }

        if (!type || !coords) return null;

        function getPoint(c) {
            let p = new OpenLayers.Geometry.Point(c[0], c[1]);
            if (Math.abs(c[0]) <= 180 && Math.abs(c[1]) <= 90 && W.map && W.map.getProjectionObject()) {
                p.transform(new OpenLayers.Projection("EPSG:4326"), W.map.getProjectionObject());
            }
            return p;
        }

        try {
            if (type === 'Point') return getPoint(coords);
            if (type === 'LineString') return new OpenLayers.Geometry.LineString(coords.map(getPoint));
            if (type === 'Polygon') {
                let rings = coords.map(ring => new OpenLayers.Geometry.LinearRing(ring.map(getPoint)));
                return new OpenLayers.Geometry.Polygon(rings);
            }
            if (type === 'MultiPoint') return new OpenLayers.Geometry.MultiPoint(coords.map(getPoint));
            if (type === 'MultiLineString') {
                let lines = coords.map(line => new OpenLayers.Geometry.LineString(line.map(getPoint)));
                return new OpenLayers.Geometry.MultiLineString(lines);
            }
            if (type === 'MultiPolygon') {
                let polys = coords.map(poly => {
                    let rings = poly.map(ring => new OpenLayers.Geometry.LinearRing(ring.map(getPoint)));
                    return new OpenLayers.Geometry.Polygon(rings);
                });
                return new OpenLayers.Geometry.MultiPolygon(polys);
            }
        } catch (e) {
            console.warn("RPSH: Error parsing GeoJSON", e);
        }
        return null;
    }

    function scanMap() {
        if (!placesLayer || !segmentsLayer || !W.map || W.map.getZoom() < 11) return;

        let cutoffTime = Date.now() - (settings.days * 86400000);
        let visibleEditorsMap = new Map();
        let objectsToDraw = [];
        let stats = { places: 0, segments: 0 };
        let initialCacheSize = Object.keys(userCache).length;

        let isEditorMode = (settings.levelFilterType === 'editor');
        let ignoreLevelFilter = (isEditorMode && settings.filterUser !== "" && settings.filterMode === 'include');

        function collectData(obj, layerType) {
            if (!obj) return;

            let geo = getProp(obj, 'geometry');
            if (!geo) return;

            let olGeo = convertGeoJSONToOL(geo);
            if (!olGeo) return;

            if (typeof W.map.getExtent === 'function') {
                let extent = W.map.getExtent();
                let bounds = typeof olGeo.getBounds === 'function' ? olGeo.getBounds() : null;
                if (extent && bounds && typeof extent.intersectsBounds === 'function') {
                    if (!extent.intersectsBounds(bounds)) return;
                }
            }

            let uTime = getProp(obj, 'updatedOn');
            let cTime = getProp(obj, 'createdOn');

            let ts = uTime || cTime;
            let timestamp = 0;
            if (ts) {
                timestamp = typeof ts === 'number' ? ts : new Date(ts).getTime();
            }

            if (settings.useDateFilter && timestamp > 0 && timestamp < cutoffTime) return;

            // ИСПРАВЛЕНИЕ ЛОГИКИ ОПРЕДЕЛЕНИЯ ID АВТОРА
            let updatedBy = getProp(obj, 'updatedBy') || getProp(obj, 'updatedUserId') || getProp(obj, 'updaterId');
            let createdBy = getProp(obj, 'createdBy') || getProp(obj, 'createdUserId') || getProp(obj, 'creatorId');

            // Если объект не редактировался, updatedBy будет пустым, и мы берем ID создателя
            let targetId = updatedBy || createdBy;

            // Если есть реальный ID обновившего, считаем объект обновленным (значок "U")
            let isUpdated = !!updatedBy;

            let embeddedName = getProp(obj, 'updatedByName') || getProp(obj, 'createdByName') || getProp(obj, 'userName');

            let editorInfo = getUserInfo(targetId, embeddedName);

            if (!isEditorMode) {
                let lockRank = getProp(obj, 'lockRank');
                if (lockRank === null || lockRank === undefined) lockRank = getProp(obj, 'rank');
                if (lockRank === null || lockRank === undefined) lockRank = 0;

                if (!settings.selectedLevels.includes(lockRank)) return;
            } else {
                let editorRankForFilter = editorInfo.isStaff ? 5 : editorInfo.rank;
                if (editorRankForFilter > 5) editorRankForFilter = 5;

                if (!ignoreLevelFilter && !settings.selectedLevels.includes(editorRankForFilter)) return;
            }

            if (editorInfo.id) {
                visibleEditorsMap.set(String(editorInfo.id), editorInfo);
            }

            objectsToDraw.push({
                obj: obj,
                olGeo: olGeo,
                type: layerType,
                editorInfo: editorInfo,
                isUpdated: isUpdated
            });
        }

        let placesRepo = getModelRepo('places');
        if (settings.showPlaces && placesRepo) {
            extractItems(placesRepo).forEach(place => collectData(place, 'place'));
        }

        let segmentsRepo = getModelRepo('segments');
        if (settings.showSegments && segmentsRepo) {
            extractItems(segmentsRepo).forEach(segment => collectData(segment, 'segment'));
        }

        if (isEditorMode && settings.filterUser !== "" && !visibleEditorsMap.has(String(settings.filterUser))) {
            settings.filterUser = "";
            let selectEl = document.getElementById('rphUserSelect');
            if (selectEl) selectEl.value = "";
            updateUIState();
            saveSettings();
            return;
        }

        let currentCacheSize = Object.keys(userCache).length;
        if (currentCacheSize !== initialCacheSize) {
            localStorage.setItem('rph_user_database', JSON.stringify(userCache));
        }

        updateDropdownUI(visibleEditorsMap);

        try {
            placesLayer.removeAllFeatures();
            segmentsLayer.removeAllFeatures();
        } catch (e) {}

        let pFeats = [];
        let sFeats = [];

        objectsToDraw.forEach(item => {
            if (isEditorMode && !isUserAllowed(item.editorInfo)) return;

            try {
                if (item.type === 'place') {
                    stats.places++;
                    let centroid = typeof item.olGeo.getCentroid === 'function' ? item.olGeo.getCentroid() : item.olGeo;
                    pFeats.push(new OpenLayers.Feature.Vector(
                        centroid,
                        { iconUrl: item.isUpdated ? iconUpdated : iconNew }
                    ));
                } else {
                    stats.segments++;
                    sFeats.push(new OpenLayers.Feature.Vector(
                        item.olGeo,
                        { color: settings.segmentColor }
                    ));
                }
            } catch (err) {}
        });

        try {
            if (pFeats.length > 0) placesLayer.addFeatures(pFeats);
            if (sFeats.length > 0) segmentsLayer.addFeatures(sFeats);
        } catch (err) {
            console.warn("RPSH: Cannot add features to layer", err);
        }

        const statsEl = document.getElementById('rphStats');
        if (statsEl) statsEl.innerText = `P: ${stats.places} | S: ${stats.segments} | Known Editors: ${currentCacheSize}`;
    }

    function initLayers() {
        placesLayer = new OpenLayers.Layer.Vector(SCRIPT_NAME + "_Places", {
            displayInLayerSwitcher: true,
            styleMap: new OpenLayers.StyleMap({
                'default': {
                    externalGraphic: "${iconUrl}",
                    graphicWidth: 40,
                    graphicHeight: 40,
                    graphicYOffset: -40
                }
            })
        });

        segmentsLayer = new OpenLayers.Layer.Vector(SCRIPT_NAME + "_Segments", {
            displayInLayerSwitcher: true,
            styleMap: new OpenLayers.StyleMap({
                'default': {
                    strokeColor: "${color}",
                    strokeWidth: 8,
                    strokeOpacity: 0.5,
                    strokeLinecap: "round"
                }
            })
        });

        W.map.addLayers([segmentsLayer, placesLayer]);
        [segmentsLayer, placesLayer].forEach(l => {
            if(l.div) {
                l.div.style.zIndex = "999999";
                l.div.style.pointerEvents = "none";
            }
        });
    }

    function updateUIState() {
        let isLockMode = (settings.levelFilterType === 'lock');
        let isOnlyThisEditor = (settings.filterUser !== "" && settings.filterMode === 'include');

        $('#rphUserSelect').prop('disabled', isLockMode);
        $('input[name=rphUserMode]').prop('disabled', isLockMode);
        $('#rphUserContainer').css('opacity', isLockMode ? '0.5' : '1');

        let disableLevels = (!isLockMode && isOnlyThisEditor);
        $('.rphLevelCheck').prop('disabled', disableLevels);
        $('#rphLevelsContainer').css('opacity', disableLevels ? '0.5' : '1');
    }

    function getTabHTML() {
        const isRu = (navigator.language || navigator.userLanguage || 'en').toLowerCase().startsWith('ru');
        const authorProfileUrl = isRu
            ? 'https://greasyfork.org/ru/users/1670546-autotourist'
            : 'https://greasyfork.org/en/users/1670546-autotourist';
        const authorLinkText = isRu
            ? 'Другие скрипты от Autotourist ↗'
            : 'More scripts by Autotourist ↗';

        let levelCheckboxes = '';
        for (let i = 1; i <= 6; i++) {
            let rank = i - 1;
            let checked = settings.selectedLevels.includes(rank) ? 'checked' : '';
            levelCheckboxes += `
                <label style="display:inline-block; width: 30%; font-size: 11px; cursor:pointer;">
                    <input type="checkbox" class="rphLevelCheck" value="${rank}" ${checked}> L${i}
                </label>`;
        }

        return `
            <div id="sidepanel-rpsh-inner" style="padding: 10px; font-family: sans-serif;">
                <h4 style="margin-bottom:10px;">RPSH</h4>

                <div id="rphUserContainer" style="background: #e8f4fd; padding: 10px; border-radius: 5px; margin-bottom: 12px; border: 1px solid #b8daff; transition: opacity 0.3s;">
                    <label style="font-weight:bold; font-size: 11px; display:block; margin-bottom:5px;">EDITORS ON SCREEN:</label>
                    <select id="rphUserSelect" style="width:100%; margin-bottom: 8px; padding: 4px; border: 1px solid #ccc; border-radius: 3px; color: black;">
                        <option value="">-- All Editors (No Filter) --</option>
                    </select>
                    <div style="display:flex; justify-content: space-between; font-size: 11px;">
                        <label style="cursor:pointer;"><input type="radio" name="rphUserMode" value="include" ${settings.filterMode === 'include' ? 'checked' : ''}> Only This</label>
                        <label style="cursor:pointer;"><input type="radio" name="rphUserMode" value="exclude" ${settings.filterMode === 'exclude' ? 'checked' : ''}> Hide This</label>
                    </div>
                </div>

                <div style="margin-bottom: 10px;">
                    <label><input type="checkbox" id="rphUseDateFilter" ${settings.useDateFilter ? 'checked' : ''}> <b>Date Filter:</b> <span id="rphValue">${settings.days}</span> d.</label>
                    <input type="range" id="rphSlider" min="1" max="90" value="${settings.days}" style="width:100%;">
                </div>

                <div style="margin-bottom: 10px; border: 1px solid #eee; padding: 5px; border-radius: 4px;">
                    <div style="font-weight:bold; font-size: 11px; margin-bottom:8px; border-bottom: 1px solid #ddd; padding-bottom: 5px;">
                        <label style="cursor:pointer; margin-right:15px; display:inline-block;">
                            <input type="radio" name="rphLevelType" value="editor" ${settings.levelFilterType === 'editor' ? 'checked' : ''}> EDITOR LEVELS
                        </label>
                        <label style="cursor:pointer; display:inline-block;">
                            <input type="radio" name="rphLevelType" value="lock" ${settings.levelFilterType === 'lock' ? 'checked' : ''}> LOCK LEVELS
                        </label>
                    </div>
                    <div id="rphLevelsContainer" style="transition: opacity 0.3s;">
                        ${levelCheckboxes}
                    </div>
                </div>

                <div style="font-size: 12px; margin-bottom: 5px;">
                    <label style="display:block; margin-bottom: 4px;"><input type="checkbox" id="rphShowPlaces" ${settings.showPlaces ? 'checked' : ''}> Show Places Highlights</label>
                    <label style="display:block;"><input type="checkbox" id="rphShowSegments" ${settings.showSegments ? 'checked' : ''}> Show Segments Highlights</label>
                </div>

                <div style="margin-bottom: 10px; border-top: 1px solid #eee; padding-top: 10px; font-size: 12px;">
                    <label style="font-weight:bold;">Segment Color:</label><br>
                    <label style="cursor:pointer; margin-right:10px;">
                        <input type="radio" name="rphColor" value="#FF0000" ${settings.segmentColor === '#FF0000' ? 'checked' : ''}> Red
                    </label>
                    <label style="cursor:pointer;">
                        <input type="radio" name="rphColor" value="#0000FF" ${settings.segmentColor === '#0000FF' ? 'checked' : ''}> Blue
                    </label>
                </div>

                <div id="rphStats" style="text-align:center; font-weight:bold; font-size:11px; margin-top:15px; color:#666;"></div>

                <div style="margin-top:14px; padding-top:10px; border-top:1px solid #e0e0e0; text-align:center; font-size:11.5px;">
                    <a id="rphAuthorLink" href="${authorProfileUrl}" target="_blank" rel="noopener noreferrer" style="color:#1e88e5; text-decoration:none; font-weight:500;">${authorLinkText}</a>
                </div>
            </div>
        `;
    }

    function initTabEvents() {
        $('#rphUserSelect').on('change', function() {
            settings.filterUser = this.value;
            updateUIState();
            saveSettings();
        });
        $('input[name=rphUserMode]').change(function() {
            settings.filterMode = this.value;
            updateUIState();
            saveSettings();
        });
        $('input[name=rphLevelType]').change(function() {
            settings.levelFilterType = this.value;
            updateUIState();
            saveSettings();
        });
        $('#rphUseDateFilter').change(function() { settings.useDateFilter = this.checked; saveSettings(); });
        $('#rphSlider').on('input', function() { $('#rphValue').text(this.value); });
        $('#rphSlider').on('change', function() { settings.days = parseInt(this.value); saveSettings(); });
        $('#rphShowPlaces').change(function() { settings.showPlaces = this.checked; saveSettings(); });
        $('#rphShowSegments').change(function() { settings.showSegments = this.checked; saveSettings(); });
        $('input[name=rphColor]').change(function() { settings.segmentColor = this.value; saveSettings(); });

        $('.rphLevelCheck').change(function() {
            let selected = [];
            $('.rphLevelCheck:checked').each(function() {
                selected.push(parseInt($(this).val()));
            });
            settings.selectedLevels = selected;
            saveSettings();
        });

        $('#rphAuthorLink').hover(
            function() { $(this).css('text-decoration', 'underline'); },
            function() { $(this).css('text-decoration', 'none'); }
        );

        updateUIState();
    }

    function injectTab() {
        var userTabs = document.getElementById('user-info');
        if (!userTabs) return setTimeout(injectTab, 500);

        var navTabs = userTabs.getElementsByClassName('nav-tabs')[0];
        var tabContent = userTabs.getElementsByClassName('tab-content')[0];

        if (!navTabs || !tabContent) return setTimeout(injectTab, 500);
        if (document.getElementById('sidepanel-rpsh')) return;

        var newtab = document.createElement('li');
        newtab.innerHTML = `<a href="#sidepanel-rpsh" data-toggle="tab" title="${TAB_NAME}">${TAB_NAME}</a>`;
        navTabs.appendChild(newtab);

        var addon = document.createElement('div');
        addon.id = "sidepanel-rpsh";
        addon.className = "tab-pane";
        addon.innerHTML = getTabHTML();
        tabContent.appendChild(addon);

        initTabEvents();
    }

    function init() {
        const saved = localStorage.getItem('autotourist_rph_settings_v2');
        if (saved) {
            let parsed = JSON.parse(saved);
            if (parsed.hasOwnProperty('selectedLevel') && !parsed.hasOwnProperty('selectedLevels')) {
                parsed.selectedLevels = parsed.selectedLevel === -1 ? [0,1,2,3,4,5] : [parsed.selectedLevel];
            }
            if (!parsed.hasOwnProperty('levelFilterType')) {
                parsed.levelFilterType = 'editor';
            }
            Object.assign(settings, parsed);
        }

        initLayers();
        injectTab();
        setInterval(scanMap, 1000);
    }

    function bootstrap() {
        if (typeof W !== 'undefined' && W.map && W.model) {
            init();
        } else {
            setTimeout(bootstrap, 500);
        }
    }

    bootstrap();
})();
