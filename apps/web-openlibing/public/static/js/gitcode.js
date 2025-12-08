

function openDialog(type, interfaceId) {
    const val = document.getElementById("interfaceModal-commments").value = ""
    document.getElementById("interfaceModal").style.display = "block";
    document.getElementById("interfaceModal-title").innerHTML = `接口审批 - ${type.startsWith('batch') ? '批量' : ''}${type.includes("agree") ? "同意" : "拒绝"}`;
    if (type.startsWith("batch")) {
        const checkboxes = document.querySelectorAll('.row-checkbox:checked');
        if (checkboxes.length === 0) {
            alert('请先选择要审批的接口！');
            closeDialog();
        }
    } else {
        document.getElementById("interfaceModal-interfaceId").value = [interfaceId];
    }
}
function closeDialog() {
    document.getElementById("interfaceModal").style.display = "none";
}
function submitDialog() {
    const comment = document.getElementById("interfaceModal-commments").value;
    const checkboxes = document.querySelectorAll('.row-checkbox:checked');
    const status = document.getElementById("interfaceModal-title").innerText.includes("同意") ? true : false;
    const params = {
        comment,
        interfaceIds: document.getElementById("interfaceModal-title").innerText.includes("批量") ? Array.from(checkboxes).map(cb => cb.value).join(",") : document.getElementById("interfaceModal-interfaceId").value,
        status
    };
    console.log('提交的审批参数：', params);
    closeDialog();
}

function getData() {
    // 本地备用数据（在无法请求到接口时使用）
    const sampleData = [
        {
            id: '111',
            name: "获取用户信息",
            filePath: "/api/user/info",
            type: "GET",
            parameters: "userId: string",
            returnType: "UserInfo",
            code: "userInfo.ts",
            codeRepository: "gitlab.com/repo/user-service",
            changeType: "增加"
        },
        {
            id: '222',
            name: "删除订单",
            filePath: "/api/order/delete",
            type: "DELETE",
            parameters: "orderId: string",
            returnType: "boolean",
            code: "orderService.ts",
            codeRepository: "gitlab.com/repo/order-service",
            changeType: "删除"
        },
        {
            id: '333',
            name: "更新商品库存",
            filePath: "/api/product/updateStock",
            type: "PUT",
            parameters: "productId: string, stock: number",
            returnType: "boolean",
            code: "productInventory.ts",
            codeRepository: "gitlab.com/repo/product-service",
            changeType: "修改"
        }
    ];

    // 如果已缓存数据，直接返回缓存（保证同步返回，避免修改现有调用逻辑）
    if (window._apiData) {
        return window._apiData
    }

    // 先返回本地数据，让页面能立即渲染；同时异步去拉取真实数据并在完成后刷新
    window._apiData = sampleData;

    // 只启动一次的异步请求
    if (!window._apiFetchStarted) {
        window._apiFetchStarted = true;

        // fetch('https://gamma.openlibing.com/gateway/openlibing-framework/project-config/get-project-anti-rule-set?projectId=2', {
        //   method: 'GET',
        //   headers: {
        //     credentials: true,
        //     Cookie: 'HWWAFSESID=e2df77361979741d46; HWWAFSESTIME=1765074723966; csrf-token-open-li-bing=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJhY2NvdW50SWQiOiIxNzM5ODEzMDkzNDI1NDgiLCJleHAiOjE3NjUxMDM1MzN9.clo0o_iIg5m3o2z01ZKhHI8IYZM7o2XxUgeJfPVsBb4; token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJhY2NvdW50SWQiOiIxNzM5ODEzMDkzNDI1NDgiLCJpc1NpZ25Qcml2YWN5UG9saWN5Ijp0cnVlLCJhY2NvdW50TG9naW4iOiIxMzQ2NzIyNzk4OCIsImFjY291bnROYW1lIjoiMTM0NjcyMjc5ODgiLCJhY2NvdW50UGxhdGZvcm0iOiJ1bmlwb3J0YWwiLCJleHAiOjE3NjUxMDM1NjEsInVzZXJOYW1lIjoiMTM0NjcyMjc5ODgiLCJ1c2VySWQiOiIxYjgzZjk1YjgyMjI0ZWQzOTgzOTAxYTFkMmNiNjM5OSJ9.2BAJ3QyxfM7jSFKayUe3CL7knOXnx83UyxgUx1pSewI; agreed-cookiepolicy={%22websiteUuid%22:%224f909cfb-d312-4a02-bf49-33d03154f093%22%2C%22cookiesType%22:{%22cookie_cat_xxx%22:true}}'
        //   }
        // })
        //   .then(res => {
        //     if (!res.ok) throw new Error('Network response was not ok')
        //     return res.json()
        //   })
        //   .then(json => {
        //     // 适配接口可能返回 { data: [...] } 或直接返回数组的情况
        //     const newData = Array.isArray(json) ? json : (json.data || sampleData)
        //     // 仅在获取到数组时替换缓存并触发界面刷新
        //     if (Array.isArray(newData)) {
        //       window._apiData = newData
        //       // 重新触发筛选渲染
        //       try { search() } catch (e) { console.error(e) }
        //     }
        //   })
        //   .catch(err => {
        //     console.error('Failed to load remote data:', err)
        //   })
    }

    return window._apiData
}

function search() {
    const filterUrl = document.getElementById("filterUrl").value;
    const filterType = document.getElementById("filterType").value;
    const filterTable = document.getElementById("filterTable");
    const typeMap = {
        '增加': 'success',
        '删除': 'danger',
        '修改': 'warning'
    };

    const data = getData().filter(item => {
        return (!filterUrl || item.filePath.includes(filterUrl)) &&
            (!filterType || filterType && item.changeType === filterType)
    })

    filterTable.getElementsByTagName("tbody")[0].innerHTML = "";
    data.forEach(item => {
        filterTable.getElementsByTagName("tbody")[0].innerHTML += `<tr>
            <td align="center"><input type="checkbox" class="row-checkbox" name="interface" value="${item.id}" /></td>
            <td>${item.name}</td>
            <td>${item.filePath}</td>
            <td>${item.type}</td>
            <td>${item.parameters}</td>
            <td>${item.returnType}</td>
            <td>${item.code}</td>
            <td>${item.codeRepository}</td>
            <td>
              <span class="text-${typeMap[item.changeType]}">${item.changeType}</span>
            </td>
            <td align="center">
              <input type="button" value="同意" onclick="openDialog('agree', ${item.id})" class="gitCode-button gitCode-agree">
              <input type="button" value="拒绝" onclick="openDialog('reject', ${item.id})" class="gitCode-button gitCode-reject">
            </td>
          </tr>`
    });

    // 更新全选框状态（在每次渲染后重置）
    const selectAll = document.getElementById('selectAll');
    if (selectAll) { selectAll.checked = false; selectAll.indeterminate = false }
}

// ---- 全选 / 反选 逻辑 ----
function setupSelectAll() {
    const filterTable = document.getElementById('filterTable');
    const selectAll = document.getElementById('selectAll');
    if (!filterTable || !selectAll) return
    const tbody = filterTable.getElementsByTagName('tbody')[0];

    function updateSelectAllState() {
        const boxes = tbody.querySelectorAll('.row-checkbox')
        if (!boxes.length) { selectAll.checked = false; selectAll.indeterminate = false; return }
        const checked = tbody.querySelectorAll('.row-checkbox:checked').length
        if (checked === 0) { selectAll.checked = false; selectAll.indeterminate = false }
        else if (checked === boxes.length) { selectAll.checked = true; selectAll.indeterminate = false }
        else { selectAll.checked = false; selectAll.indeterminate = true }
    }

    // 点击表头全选/取消全选
    selectAll.addEventListener('change', () => {
        const boxes = tbody.querySelectorAll('.row-checkbox')
        boxes.forEach(cb => { cb.checked = selectAll.checked })
    });

    // 委托：监听 tbody 中的复选框变化，更新表头状态
    tbody.addEventListener('change', (e) => {
        if (e.target && e.target.matches && e.target.matches('.row-checkbox')) {
            updateSelectAllState()
        }
    });

    // 页面首次渲染后同步状态
    updateSelectAllState();
}


search();
setupSelectAll();
