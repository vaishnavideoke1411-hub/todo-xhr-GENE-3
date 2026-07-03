const cl = console.log;

const todoForm = document.getElementById('todoForm')
const titlecontrol = document.getElementById('title')
const userIdcontrol = document.getElementById('userId')
const statuscontrol = document.getElementById('completed')
const AddButton = document.getElementById('AddButton')
const UpdateButton = document.getElementById('UpdateButton')
const todoContainer = document.getElementById('todoContainer')
const spinner = document.getElementById('spinner')

let todoArr = []

let BASE_URL = 'https://jsonplaceholder.typicode.com'


function snackbar(msg , icon){
    swal.fire({
        title : msg ,
        icon : icon ,
        timer : 3000
    })
}

function statusicon(res){
    if (res.toString() == 'true') {
        return `<span class="badge badge-success">Completed</span>`

    }else{
        return `<span class="badge badge-warning">Pending</span>`
    }
}


function makeApiCall(methodName , api_URL , body=null ,successCb , errorCb){
    spinner.classList.remove('d-none')

    let xhr = new XMLHttpRequest()

    xhr.open(methodName , api_URL)
    xhr.send(body ? JSON.stringify(body):null)

    xhr.onload = function(){
        if (xhr.status >= 200 && xhr.status <=299) {
            let res = JSON.parse(xhr.response)

            if (methodName === 'GET') {
                successCb(res)
            } else if (methodName === 'POST') {
                body.id = res.id
                successCb(body)
            } else if (methodName === 'PUT' || methodName === 'PATCH') {
                successCb(body)
            } else {
                successCb()
            }
                
        }else{
            let err = JSON.parse(xhr.response)
            errorCb(err , 'error')
        }
        spinner.classList.add('d-none')
    }
}

function fetchtodos(){
    let POST_URL = `${BASE_URL}/todos`

    makeApiCall('GET' , POST_URL , null , createSingleRow , snackbar)
}

fetchtodos()


function createSingleRow(res){
    todoArr = res

    todoArr.reverse()

    let result = ''

    todoArr.forEach((ele) => {
        
        result += `
            <div class="col-md-3 mt-4" id="${ele.id}">
                <div class="card h-100 text-center">

                    <div class="card-header">
                        <h5>${statusicon(ele.completed)}</h5>
                    </div>

                    <div class="card-body">
                        <p>${ele.title}</p>
                        <h5>${ele.userId}</h5>

                    </div>


                    <div class="card-footer d-flex justify-content-between">
                        <button onclick="onEdit(this)">
                            <i type="button" class="fa-regular fa-pen-to-square text-info"></i>
                        </button>

                        <button onclick="onRemove(this)">
                            <i type="button" class="fa-solid fa-trash text-danger"></i>
                        </button>  
                    </div>
                    
                </div>
            </div>
            `

    });

    const todoContainer = document.getElementById('todoContainer')
    todoContainer.innerHTML = result
}

function onSubmit(eve){
    // spinner.classList.remove('d-none')
    eve.preventDefault()

    let newTodo = {
        title : titlecontrol.value,
        userId : userIdcontrol.value,
        completed: statuscontrol.value === "true"
    }

    // cl(newtodo)

    todoArr.unshift(newTodo)

    let POST_URL = `${BASE_URL}/todos`

    makeApiCall('POST' , POST_URL , newTodo , AddSingleCardUI , snackbar)

    // spinner.classList.add('d-none')
}

function AddSingleCardUI(res){
    let div = document.createElement('div')
    div.id = res.id 

    div.innerHTML = `
                <div class="card h-100">

                    <div class="card-header">
                        <h5>${statusicon(res.completed)}</h5>
                    </div>

                    <div class="card-body">
                        <p>${res.title}</p>
                        <h5>${res.userId}</h5>

                    </div>


                    <div class="card-footer d-flex justify-content-between">
                        <button onclick="onEdit(this)">
                            <i type="button" class="fa-regular fa-pen-to-square text-info"></i>
                        </button>

                        <button onclick="onRemove(this)">
                            <i type="button" class="fa-solid fa-trash text-danger"></i>
                        </button>  
                    </div>
                    
                </div>
            </div>
    `

    const todoContainer = document.getElementById('todoContainer')
    todoContainer.prepend(div)

    todoForm.reset()

    snackbar(`The Todo with Id ${res.id} Is Added Successfully...!` , `success`)

}

function onEdit(id){
    let EditId = id.closest('[id]').id

    localStorage.setItem('Edit_Id' , EditId)
    let Edit_URL = `${BASE_URL}/todos/${EditId}`

    makeApiCall('GET' , Edit_URL , null , PatchDataonUI , snackbar)

}

function PatchDataonUI(res){
    titlecontrol.value = res.title
    userIdcontrol.value = res.userId
    statuscontrol.value = res.completed.toString()

    AddButton.classList.add('d-none')
    UpdateButton.classList.remove('d-none')

    todoForm.scrollIntoView({
        behavior : "smooth",
        block : "start"
    })
}

function onUpdate(){
    let UPDATED_Id = localStorage.getItem('Edit_Id')

    let updateObj = {
        title : titlecontrol.value,
        userId : userIdcontrol.value,
        completed: statuscontrol.value === "true",
        id : UPDATED_Id
    }

    let Update_URL = `${BASE_URL}/todos/${UPDATED_Id}`

    makeApiCall('PUT' , Update_URL , updateObj , updateonUI , snackbar)
}


function updateonUI(res){
    let UPDATED_Id = localStorage.getItem('Edit_Id')

    let div = document.getElementById(UPDATED_Id)

    
    let h5 = div.querySelector('.card-header h5')
        h5.innerHTML = statusicon(res.completed);

    let p = div.querySelector('.card-body p')
        p.innerHTML = res.title

    todoForm.reset()

    AddButton.classList.remove('d-none')
    UpdateButton.classList.add('d-none')

    snackbar(`The Todo With Id ${res.id} Is Updated Successfully...!` , `success`)

    // let div = document.getElementById(res.id)

    div.scrollIntoView({
        behavior : 'smooth',
        block : 'center'
    })

    div.classList.add('highlight')

    setTimeout(() => {
        div.classList.remove('highlight')
    }, 4000);
}


function onRemove(ele){
    let Remove_ID = ele.closest('div').id

    Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"

        }).then((result) => {
            if (result.isConfirmed) {
                localStorage.setItem('Remove_ID' , Remove_ID)

                let Remove_URL = `${BASE_URL}/todos/${Remove_ID}`;

                makeApiCall('DELETE', Remove_URL , null , removeonUI , snackbar)
            }
        });
}


function removeonUI(){
    let ele = localStorage.getItem('Remove_ID')

    todoArr.pop()

    document.getElementById(ele).remove()


    
}


todoForm.addEventListener('submit' ,onSubmit)
UpdateButton.addEventListener('click' , onUpdate)