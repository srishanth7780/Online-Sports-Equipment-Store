// ---------- MOCK DATABASE (array of objects) ----------
    let mockProducts = [
      { id: "p1", name: "Nike Strike Ball", category: "Football", price: 29.99, stock: 45, status: "active" },
      { id: "p2", name: "Adidas Predator", category: "Football", price: 89.99, stock: 12, status: "active" },
      { id: "p3", name: "Spalding NBA Ball", category: "Basketball", price: 39.99, stock: 28, status: "active" },
      { id: "p4", name: "Wilson Evolution", category: "Basketball", price: 64.99, stock: 5, status: "inactive" },
      { id: "p5", name: "ASICS Gel Nimbus", category: "Running", price: 139.99, stock: 8, status: "active" },
      { id: "p6", name: "Babolat Pure Drive", category: "Tennis", price: 229.99, stock: 3, status: "active" },
      { id: "p7", name: "Speedo Vanquisher", category: "Swimming", price: 24.99, stock: 34, status: "active" },
    ];

    // ---------- CENTRALIZED STATE OBJECT ----------
    const AppState = {
      products: [...mockProducts],
      filters: {
        searchQuery: "",
        category: "all",
        sortBy: "name"
      }
    };

    // Helper: generate unique ID for new product
    function generateId() {
      return 'prod_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
    }

    // ---------- CRUD OPERATIONS (mutate state then re-render) ----------
    function addProduct(productData) {
      const newProduct = {
        id: generateId(),
        name: productData.name,
        category: productData.category,
        price: parseFloat(productData.price),
        stock: parseInt(productData.stock, 10),
        status: "active"
      };
      AppState.products.push(newProduct);
      render();  // update DOM from centralized state
    }

    function deleteProduct(productId) {
      AppState.products = AppState.products.filter(p => p.id !== productId);
      render();
    }

    function toggleProductStatus(productId) {
      const product = AppState.products.find(p => p.id === productId);
      if (product) {
        product.status = product.status === "active" ? "inactive" : "active";
        render();
      }
    }

    // Update filters & search (trigger re-render)
    function setSearchQuery(query) {
      AppState.filters.searchQuery = query.toLowerCase();
      render();
    }
    function setCategoryFilter(cat) {
      AppState.filters.category = cat;
      render();
    }
    function setSortBy(sort) {
      AppState.filters.sortBy = sort;
      render();
    }

    // ---------- FILTERING & SORTING LOGIC (pure functions from state) ----------
    function getFilteredSortedProducts() {
      let filtered = [...AppState.products];
      const { searchQuery, category, sortBy } = AppState.filters;
      
      // search filter (name or category)
      if (searchQuery) {
        filtered = filtered.filter(p => 
          p.name.toLowerCase().includes(searchQuery) || 
          p.category.toLowerCase().includes(searchQuery)
        );
      }
      // category filter
      if (category !== "all") {
        filtered = filtered.filter(p => p.category === category);
      }
      
      // sorting
      if (sortBy === "name") {
        filtered.sort((a,b) => a.name.localeCompare(b.name));
      } else if (sortBy === "priceLow") {
        filtered.sort((a,b) => a.price - b.price);
      } else if (sortBy === "priceHigh") {
        filtered.sort((a,b) => b.price - a.price);
      } else if (sortBy === "stock") {
        filtered.sort((a,b) => a.stock - b.stock);
      }
      return filtered;
    }

    // Compute KPI metrics from raw state (all products)
    function computeKPIs() {
      const totalProducts = AppState.products.length;
      const totalValue = AppState.products.reduce((sum, p) => sum + (p.price * p.stock), 0);
      const lowStockItems = AppState.products.filter(p => p.stock < 10).length;
      const activeItems = AppState.products.filter(p => p.status === "active").length;
      return { totalProducts, totalValue: totalValue.toFixed(2), lowStockItems, activeItems };
    }

    // ---------- RENDER FUNCTION: updates entire UI based on state ----------
    function render() {
      renderKPICards();
      renderTable();
      syncInputFieldsWithState();  // keep filter inputs in sync
    }

    function renderKPICards() {
      const kpis = computeKPIs();
      const kpiConfig = [
        { title: "Total Products", value: kpis.totalProducts, icon: "fas fa-boxes", color: "bg-indigo-50 text-indigo-700" },
        { title: "Inventory Value", value: `$${kpis.totalValue}`, icon: "fas fa-dollar-sign", color: "bg-emerald-50 text-emerald-700" },
        { title: "Low Stock Items", value: kpis.lowStockItems, icon: "fas fa-exclamation-triangle", color: "bg-amber-50 text-amber-700" },
        { title: "Active Listings", value: kpis.activeItems, icon: "fas fa-check-circle", color: "bg-sky-50 text-sky-700" }
      ];
      const container = document.getElementById("kpiContainer");
      if (!container) return;
      container.innerHTML = kpiConfig.map(k => `
        <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100 card-hover transition">
          <div class="flex justify-between items-start">
            <div>
              <p class="text-gray-500 text-sm font-medium">${k.title}</p>
              <p class="text-2xl font-bold text-gray-800 mt-1">${k.value}</p>
            </div>
            <div class="w-10 h-10 rounded-full ${k.color} flex items-center justify-center text-lg"><i class="${k.icon}"></i></div>
          </div>
        </div>
      `).join('');
    }

    function renderTable() {
      const productsList = getFilteredSortedProducts();
      const tbody = document.getElementById("tableBody");
      const emptyMsgDiv = document.getElementById("emptyTableMsg");
      if (!tbody) return;
      
      if (productsList.length === 0) {
        tbody.innerHTML = '';
        emptyMsgDiv.classList.remove("hidden");
        return;
      }
      emptyMsgDiv.classList.add("hidden");
      
      tbody.innerHTML = productsList.map(product => `
        <tr class="hover:bg-gray-50 transition">
          <td class="px-6 py-4 whitespace-nowrap">
            <div class="flex items-center">
              <div class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-indigo-500 mr-3"><i class="fas fa-football"></i></div>
              <div class="font-medium text-gray-800">${escapeHtml(product.name)}</div>
            </div>
          </td>
          <td class="px-6 py-4 whitespace-nowrap"><span class="text-sm text-gray-600">${product.category}</span></td>
          <td class="px-6 py-4 whitespace-nowrap font-medium text-gray-800">$${product.price.toFixed(2)}</td>
          <td class="px-6 py-4 whitespace-nowrap">
            <span class="text-sm ${product.stock <= 5 ? 'text-red-600 font-semibold' : 'text-gray-700'}">${product.stock} units</span>
          </td>
          <td class="px-6 py-4 whitespace-nowrap">
            <button class="status-badge toggle-status-btn px-2.5 py-1 rounded-full text-xs font-medium ${product.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}" data-id="${product.id}">
              ${product.status === 'active' ? '● Active' : '○ Inactive'}
            </button>
          </td>
          <td class="px-6 py-4 whitespace-nowrap text-right">
            <button class="text-indigo-600 hover:text-indigo-800 mx-1 toggle-status-icon action-btn" data-id="${product.id}" title="Toggle Status"><i class="fas fa-sync-alt"></i></button>
            <button class="text-red-500 hover:text-red-700 mx-1 delete-product-btn action-btn" data-id="${product.id}" title="Delete"><i class="fas fa-trash-alt"></i></button>
          </td>
        </tr>
      `).join('');
      
      // Attach event listeners to dynamically created buttons (status toggle and delete)
      document.querySelectorAll('.toggle-status-btn').forEach(btn => {
        btn.removeEventListener('click', handleToggleStatus);
        btn.addEventListener('click', handleToggleStatus);
      });
      document.querySelectorAll('.delete-product-btn').forEach(btn => {
        btn.removeEventListener('click', handleDeleteProduct);
        btn.addEventListener('click', handleDeleteProduct);
      });
      document.querySelectorAll('.toggle-status-icon').forEach(btn => {
        btn.removeEventListener('click', handleToggleStatus);
        btn.addEventListener('click', handleToggleStatus);
      });
    }
    
    // helper to escape HTML to avoid XSS
    function escapeHtml(str) {
      return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
      });
    }
    
    // Event handlers for inline actions
    function handleToggleStatus(e) {
      const btn = e.currentTarget;
      const productId = btn.getAttribute('data-id');
      if (productId) toggleProductStatus(productId);
    }
    function handleDeleteProduct(e) {
      const btn = e.currentTarget;
      const productId = btn.getAttribute('data-id');
      if (productId && confirm("Delete this product permanently?")) deleteProduct(productId);
    }
    
    // Sync filter input fields (search, category, sort) with state after any render
    function syncInputFieldsWithState() {
      const searchInput = document.getElementById("filterSearchInput");
      const categorySelect = document.getElementById("categoryFilterSelect");
      const sortSelect = document.getElementById("sortBySelect");
      if (searchInput && searchInput.value !== AppState.filters.searchQuery) {
        searchInput.value = AppState.filters.searchQuery;
      }
      if (categorySelect && categorySelect.value !== AppState.filters.category) {
        categorySelect.value = AppState.filters.category;
      }
      if (sortSelect && sortSelect.value !== AppState.filters.sortBy) {
        sortSelect.value = AppState.filters.sortBy;
      }
    }
    
    // ---------- MODAL HANDLING (Create product) ----------
    const modal = document.getElementById("productModal");
    const openModalBtn = document.getElementById("openModalBtn");
    const closeModalBtn = document.getElementById("closeModalBtn");
    const cancelModalBtn = document.getElementById("cancelModalBtn");
    const productForm = document.getElementById("productForm");
    
    function openModal() {
      modal.classList.remove("invisible", "opacity-0");
      modal.classList.add("visible", "opacity-100");
      document.getElementById("productForm").reset();
    }
    function closeModal() {
      modal.classList.add("invisible", "opacity-0");
      modal.classList.remove("visible", "opacity-100");
    }
    openModalBtn?.addEventListener("click", openModal);
    closeModalBtn?.addEventListener("click", closeModal);
    cancelModalBtn?.addEventListener("click", closeModal);
    modal?.addEventListener("click", (e) => { if(e.target === modal) closeModal(); });
    
    productForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("productName").value.trim();
      const category = document.getElementById("productCategory").value;
      const price = parseFloat(document.getElementById("productPrice").value);
      const stock = parseInt(document.getElementById("productStock").value, 10);
      if (!name || isNaN(price) || isNaN(stock) || price <= 0 || stock < 0) {
        alert("Please provide valid product details");
        return;
      }
      addProduct({ name, category, price, stock });
      closeModal();
    });
    
    // ---------- EVENT LISTENERS FOR FILTERS ----------
    const filterSearch = document.getElementById("filterSearchInput");
    const categoryFilter = document.getElementById("categoryFilterSelect");
    const sortByFilter = document.getElementById("sortBySelect");
    filterSearch?.addEventListener("input", (e) => setSearchQuery(e.target.value));
    categoryFilter?.addEventListener("change", (e) => setCategoryFilter(e.target.value));
    sortByFilter?.addEventListener("change", (e) => setSortBy(e.target.value));
    
    // ---------- SIDEBAR COLLAPSE (mobile & toggle) ----------
    const sidebar = document.getElementById("sidebar");
    const toggleBtn = document.getElementById("toggleSidebarBtn");
    const closeSidebarBtn = document.getElementById("closeSidebarBtn");
    const mobileOverlay = document.getElementById("mobileOverlay");
    
    function openSidebar() {
      sidebar.classList.remove("-translate-x-full");
      if (window.innerWidth < 1024) {
        mobileOverlay.classList.remove("hidden");
      }
    }
    function closeSidebar() {
      if (window.innerWidth < 1024) {
        sidebar.classList.add("-translate-x-full");
        mobileOverlay.classList.add("hidden");
      }
    }
    toggleBtn?.addEventListener("click", () => {
      if (sidebar.classList.contains("-translate-x-full")) openSidebar();
      else closeSidebar();
    });
    closeSidebarBtn?.addEventListener("click", closeSidebar);
    mobileOverlay?.addEventListener("click", closeSidebar);
    window.addEventListener("resize", () => {
      if (window.innerWidth >= 1024) {
        sidebar.classList.remove("-translate-x-full");
        mobileOverlay.classList.add("hidden");
      } else {
        if (!sidebar.classList.contains("-translate-x-full") && window.innerWidth < 1024) {
          mobileOverlay.classList.remove("hidden");
        } else {
          mobileOverlay.classList.add("hidden");
        }
      }
    });
    
    // INITIAL RENDER
    render();